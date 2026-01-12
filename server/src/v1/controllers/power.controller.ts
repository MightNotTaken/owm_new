import { createRangeController, deviceIdFilter } from './range.helpers';

import { Power } from '../entities';

export const listPower = createRangeController(
  Power,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'total', 'average', 'max', 'min'],
  'timestamp',
);

export const listPowerDifference = createRangeController(
  Power,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'total', 'average', 'max', 'min'],
  'timestamp',
  'difference',
);

