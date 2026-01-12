import { createRangeController, deviceIdFilter } from './range.helpers';

import { PowerFactor } from '../entities';

export const listPowerFactor = createRangeController(
  PowerFactor,
  deviceIdFilter,
  'timestamp',
  ['powerFactor'],
  'timestamp',
);

export const listPowerFactorDifference = createRangeController(
  PowerFactor,
  deviceIdFilter,
  'timestamp',
  ['powerFactor'],
  'timestamp',
  'difference',
);

