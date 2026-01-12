import { createRangeController, deviceIdFilter } from './range.helpers';

import { VoltageNeutral } from '../entities';

export const listVoltageNeutral = createRangeController(
  VoltageNeutral,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'],
  'timestamp',
);

export const listVoltageNeutralDifference = createRangeController(
  VoltageNeutral,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'],
  'timestamp',
  'difference',
);

