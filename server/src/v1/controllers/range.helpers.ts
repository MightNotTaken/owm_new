import { Request, Response } from 'express';
import {
  Between,
  EntityTarget,
  FindOptionsWhere,
  LessThan,
  LessThanOrEqual,
  MoreThanOrEqual,
  ObjectLiteral,
} from 'typeorm';
import { ParsedQs } from 'qs';

import dataSource from '../../data-source';

type QueryParamValue = string | ParsedQs | Array<string | ParsedQs>;

type TimeRange = {
  start?: Date;
  end?: Date;
  error?: string;
};

const toStringParam = (value?: QueryParamValue): string | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return toStringParam(value[0]);
  }

  if (typeof value === 'object') {
    return undefined;
  }

  return value;
};

const parseDateParam = (value?: QueryParamValue) => {
  const param = toStringParam(value);
  if (!param) {
    return null;
  }

  const parsed = new Date(param);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const parseIntervalParam = (value?: QueryParamValue) => {
  const param = toStringParam(value);
  if (!param) {
    return undefined;
  }

  const parsed = Number(param);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.max(1, Math.floor(parsed));
};

const parseLimitParam = (value?: QueryParamValue) => {
  const param = toStringParam(value);
  if (!param) {
    return undefined;
  }

  const parsed = Number(param);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.floor(parsed);
};

const extractRange = (req: Request): TimeRange => {
  const rawStart = req.query.start as QueryParamValue | undefined;
  const rawEnd = req.query.end as QueryParamValue | undefined;
  const start = parseDateParam(rawStart);
  const end = parseDateParam(rawEnd);

  if (rawStart !== undefined && start === null) {
    return { error: 'start must be a valid ISO date' };
  }

  if (rawEnd !== undefined && end === null) {
    return { error: 'end must be a valid ISO date' };
  }

  if (start && end && start > end) {
    return { error: 'start must be before or equal to end' };
  }

  return { start: start ?? undefined, end: end ?? undefined };
};

const toDateValue = (value: unknown): Date | null => {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
};

const toNumericValue = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isNaN(parsed) || !Number.isFinite(parsed) ? null : parsed;
  }

  return null;
};

export type AggregationMode = 'average' | 'difference';

type ColumnPostProcessor = (value: number) => number;

const aggregateRowsByInterval = (
  rows: ObjectLiteral[],
  intervalMinutes: number,
  columns: string[],
  timeField = 'createdAt',
  mode: AggregationMode = 'average',
  initialPrevLast?: Record<string, number>,
  columnModes?: Record<string, AggregationMode>,
  columnPostProcessors?: Record<string, ColumnPostProcessor>,
) => {
  const intervalMs = intervalMinutes * 60 * 1000;
  type Bucket = {
    sums: Record<string, number>;
    last: Record<string, number | undefined>;
    count: number;
    deviceId?: number;
  };
  console.log({mode})

  const bucketMap = new Map<number, Bucket>();

  for (const row of rows) {
    const primaryTime = toDateValue(row[timeField]);
    const fallbackTime =
      timeField !== 'createdAt' ? toDateValue(row.createdAt) : null;
    const bucketTime = primaryTime ?? fallbackTime;
    if (!bucketTime) {
      continue;
    }

    const bucketStart = Math.floor(bucketTime.getTime() / intervalMs) * intervalMs;
    const bucket = (bucketMap.get(bucketStart) ?? {
      sums: {},
      last: {},
      count: 0,
    }) as Bucket;

    if (bucket.deviceId === undefined && typeof row.deviceId === 'number') {
      bucket.deviceId = row.deviceId;
    }

    for (const column of columns) {
      const value = toNumericValue(row[column]);
      if (value === null) {
        continue;
      }

      const columnMode = columnModes?.[column] ?? mode;
      if (columnMode === 'average') {
        bucket.sums[column] = (bucket.sums[column] ?? 0) + value;
      } else {
        bucket.last[column] = value;
      }
    }

    bucket.count += 1;
    bucketMap.set(bucketStart, bucket);
  }

  const buckets = Array.from(bucketMap.entries()).sort((a, b) => a[0] - b[0]);
  const prevLastByColumn: Record<string, number | undefined> = {
    ...(initialPrevLast ?? {}),
  };
  return buckets.map(([bucketStart, bucket]) => {
      const roundedValue = (value: number) => Number(value.toFixed(2));
      const applyProcessor = (column: string, value: number) => {
        const processor = columnPostProcessors?.[column];
        return processor ? processor(value) : value;
      };
      const aggregated: Record<string, number | Date | undefined> = {
        intervalStart: new Date(bucketStart),
        intervalEnd: new Date(bucketStart + intervalMs),
        count: bucket.count,
      };

      if (bucket.deviceId !== undefined) {
        aggregated.deviceId = bucket.deviceId;
      }

      for (const column of columns) {
        if (mode === 'average') {
          const sum = bucket.sums[column] ?? 0;
          const computed =
            bucket.count > 0 ? roundedValue(sum / bucket.count) : 0;
          aggregated[column] = applyProcessor(column, computed);
          continue;
        }

        const last = bucket.last[column];
        if (last === undefined) {
          aggregated[column] = 0;
          continue;
        }

        const prevLast = prevLastByColumn[column];
        if (prevLast === undefined) {
          aggregated[column] = 0;
        } else {
          const rawDiff = last - prevLast;
          aggregated[column] = applyProcessor(column, roundedValue(rawDiff));
        }
        prevLastByColumn[column] = last;
      }

      return aggregated;
    });
};

const parseDeviceId = (req: Request): number | undefined => {
  const raw = toStringParam(req.query.deviceId as QueryParamValue);
  if (!raw) {
    return undefined;
  }

  const parsed = Number(raw);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const deviceIdFilter = (req: Request) => {
  const deviceId = parseDeviceId(req);
  if (deviceId === undefined) {
    return undefined;
  }
  return { deviceId };
};

const buildTimeCondition = (range: TimeRange, column = 'timestamp') => {
  if (range.start && range.end) {
    return { [column]: Between(range.start, range.end) } as FindOptionsWhere<ObjectLiteral>;
  }

  if (range.start) {
    return { [column]: MoreThanOrEqual(range.start) } as FindOptionsWhere<ObjectLiteral>;
  }

  if (range.end) {
    return { [column]: LessThanOrEqual(range.end) } as FindOptionsWhere<ObjectLiteral>;
  }

  return {} as FindOptionsWhere<ObjectLiteral>;
};

const createRangeController = (
  entity: EntityTarget<ObjectLiteral>,
  extraWhere?: (req: Request) => FindOptionsWhere<ObjectLiteral> | undefined,
  timeColumn = 'timestamp',
  aggregationColumns?: string[],
  aggregationTimeColumn = 'timestamp',
  aggregationMode: AggregationMode = 'average',
  aggregationColumnModes?: Record<string, AggregationMode>,
  resolveAggregationMode?: (req: Request) => AggregationMode,
  columnPostProcessors?: Record<string, ColumnPostProcessor>,
) => async (req: Request, res: Response) => {
  const range = extractRange(req);
  console.log("range", range);
  if (range.error) {
    return res.status(400).json({ error: range.error });
  }

  const repository = dataSource.getRepository(entity);
  const timeCondition = buildTimeCondition(range, timeColumn);
  const intervalMinutes = parseIntervalParam(req.query.interval as QueryParamValue);
  const limit = parseLimitParam(req.query.limit as QueryParamValue);
  const shouldAggregate = !!(aggregationColumns?.length && intervalMinutes);
  const aggregationCondition = shouldAggregate
    ? buildTimeCondition(range, aggregationTimeColumn)
    : {};
  const extra = extraWhere?.(req);
  const combinedWhere: Record<string, unknown> = { ...extra, ...timeCondition };
  if (shouldAggregate) {
    Object.assign(combinedWhere, aggregationCondition);
  }
  const orderClause: Record<string, 'ASC' | 'DESC'> = { [timeColumn]: 'ASC' };
  const findOptions: {
    where?: FindOptionsWhere<ObjectLiteral>;
    order: Record<string, 'ASC' | 'DESC'>;
    take?: number;
  } = { order: orderClause };

  if (Object.keys(combinedWhere).length) {
    findOptions.where = combinedWhere;
  }

  let shouldReverseForLatest = false;
  if (limit) {
    findOptions.take = limit;
    orderClause[timeColumn] = 'DESC';
    shouldReverseForLatest = true;
  }

  try {
    const aggregationColumnsList = aggregationColumns ?? [];
    const aggregationModeToUse =
      resolveAggregationMode?.(req) ?? aggregationMode;
    const shouldSeedPrevious =
      shouldAggregate && aggregationModeToUse === 'difference' && range.start && aggregationColumnsList.length;
    let initialPrevLast: Record<string, number> | undefined;
    if (shouldSeedPrevious) {
      const priorWhere: Record<string, unknown> = { ...(extra ?? {}) };
      priorWhere[aggregationTimeColumn] = LessThan(range.start);

      const priorRow = await repository.findOne({
        where: priorWhere,
        order: { [aggregationTimeColumn]: 'DESC' },
      });

      if (priorRow) {
        initialPrevLast = {};
        for (const column of aggregationColumnsList) {
          const value = toNumericValue(priorRow[column]);
          if (value !== null) {
            initialPrevLast[column] = value;
          }
        }
      }
    }

    const data = await repository.find(findOptions);
    const orderedData = shouldReverseForLatest ? data.reverse() : data;
    console.log("data", data.length);
    if (shouldAggregate) {
      const aggregated = aggregateRowsByInterval(
        orderedData,
        intervalMinutes!,
        aggregationColumnsList,
        aggregationTimeColumn,
        aggregationModeToUse,
        initialPrevLast,
        aggregationColumnModes,
        columnPostProcessors,
      );
      return res.json({ data: aggregated });
    }
    return res.json({ data: orderedData });
  } catch (error) {
    console.error(`controllers.range failed for ${repository.metadata.name}`, error);
    return res.status(500).json({ error: 'unable to read records' });
  }
};

export { createRangeController, deviceIdFilter, extractRange, buildTimeCondition, toStringParam };

