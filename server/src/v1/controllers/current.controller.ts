import { createRangeController, deviceIdFilter } from './range.helpers';

import { Current } from '../entities';

export const listCurrent = createRangeController(
  Current,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'average', 'max', 'min', 'total'],
  'timestamp',
);

export const listCurrentDifference = createRangeController(
  Current,
  deviceIdFilter,
  'timestamp',
  ['phase1', 'phase2', 'phase3', 'average', 'max', 'min', 'total'],
  'timestamp',
  'difference',
);

