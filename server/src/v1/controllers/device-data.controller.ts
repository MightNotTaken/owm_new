import { Request, Response } from 'express';
import { EntityTarget, ObjectLiteral } from 'typeorm';

import dataSource from '../../data-source';
import {
  Current,
  Device,
  DeviceEntry,
  Energy,
  Firmware,
  FirmwareType,
  Power,
  PowerFactor,
  VoltageNeutral,
  VoltagePair,
  Water,
} from '../entities';
import { buildTimeCondition, extractRange } from './range.helpers';

const entities: Array<{
  key: string;
  entity: EntityTarget<ObjectLiteral>;
  timeColumn: 'timestamp' | 'createdAt';
}> = [
  { key: 'deviceEntries', entity: DeviceEntry, timeColumn: 'createdAt' },
  { key: 'current', entity: Current, timeColumn: 'timestamp' },
  { key: 'voltagePair', entity: VoltagePair, timeColumn: 'timestamp' },
  { key: 'voltageNeutral', entity: VoltageNeutral, timeColumn: 'timestamp' },
  { key: 'power', entity: Power, timeColumn: 'timestamp' },
  { key: 'energy', entity: Energy, timeColumn: 'timestamp' },
  { key: 'water', entity: Water, timeColumn: 'timestamp' },
  { key: 'powerFactor', entity: PowerFactor, timeColumn: 'timestamp' },
];
export const getDeviceDataByMac = async (req: Request, res: Response) => {
  const range = extractRange(req);
  if (range.error) {
    return res.status(400).json({ error: range.error });
  }

  const deviceRepo = dataSource.getRepository(Device);
  const device = await deviceRepo.findOneBy({ mac: req.params.mac });
  if (!device) {
    return res.status(404).json({ error: 'device not found' });
  }

  const results: Record<string, any[]> = {};
  const timestampCondition = buildTimeCondition(range, 'timestamp');
  const createdAtCondition = buildTimeCondition(range);
  const hasTimestampFilter = Object.keys(timestampCondition).length > 0;
  const hasCreatedAtFilter = Object.keys(createdAtCondition).length > 0;

  for (const { key, entity, timeColumn } of entities) {
    const repo = dataSource.getRepository<ObjectLiteral>(entity);
    const condition = timeColumn === 'timestamp' ? timestampCondition : createdAtCondition;
    const hasFilter = timeColumn === 'timestamp' ? hasTimestampFilter : hasCreatedAtFilter;
    const where = hasFilter ? { deviceId: device.id, ...condition } : { deviceId: device.id };
    const orderClause: Record<string, 'ASC'> = { [timeColumn]: 'ASC' };
    results[key] = await repo.find({
      where,
      order: orderClause,
    });
  }

  const firmwareOptions: Record<string, any> = { order: { createdAt: 'ASC' } };
  const firmwareTypesOptions: Record<string, any> = { order: { createdAt: 'ASC' } };
  if (hasCreatedAtFilter) {
    firmwareOptions.where = createdAtCondition;
    firmwareTypesOptions.where = createdAtCondition;
  }
  results.firmwares = await dataSource.getRepository(Firmware).find(firmwareOptions);
  results.firmwareTypes = await dataSource.getRepository(FirmwareType).find(firmwareTypesOptions);

  return res.json({
    data: {
      device,
      records: results,
    },
  });
};

