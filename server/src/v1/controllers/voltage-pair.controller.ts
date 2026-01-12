import { createRangeController, deviceIdFilter } from './range.helpers';

import { VoltagePair } from '../entities';

export const listVoltagePair = createRangeController(
  VoltagePair,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'],
  'timestamp',
);

export const listVoltagePairDifference = createRangeController(
  VoltagePair,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'],
  'timestamp',
  'difference',
);

