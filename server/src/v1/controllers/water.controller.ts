import { createRangeController, deviceIdFilter, toStringParam } from './range.helpers';
import { Request } from 'express';

import { Water } from '../entities';

const waterColumns = [
  'firstTotalizer',
  'liveFlow',
  'secondTotalizer',
  'totalFlow',
  'averageFlow',
  'maxFlow',
];

const waterColumnModes = {
  firstTotalizer: 'difference',
  secondTotalizer: 'difference',
  totalFlow: 'difference',
  liveFlow: 'average',
  averageFlow: 'average',
  maxFlow: 'average',
} as const;

const nonNegative = (value: number) => Math.max(0, value);
const waterColumnPostProcessors = {
  liveFlow: nonNegative,
  averageFlow: nonNegative,
  maxFlow: nonNegative,
};

const resolveWaterAggregationMode = (req: Request): 'average' | 'difference' =>
  toStringParam(req.query.measure) === 'totalizer' ? 'difference' : 'average';

export const listWater = createRangeController(
  Water,
  deviceIdFilter,
  'timestamp',
  waterColumns,
  'timestamp',
  'average',
  undefined,
  resolveWaterAggregationMode,
  waterColumnPostProcessors,
);

export const listWaterDifference = createRangeController(
  Water,
  deviceIdFilter,
  'timestamp',
  waterColumns,
  'timestamp',
  'difference',
  waterColumnModes,
  undefined,
  waterColumnPostProcessors,
);

