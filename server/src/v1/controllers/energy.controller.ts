import { createRangeController, deviceIdFilter } from './range.helpers';

import { Energy } from '../entities';

export const listEnergy = createRangeController(
  Energy,
  deviceIdFilter,
  'timestamp',
  ['totalEnergy'],
  'timestamp',
  'difference',
);

export const listEnergyDifference = createRangeController(
  Energy,
  deviceIdFilter,
  'timestamp',
  ['totalEnergy'],
  'timestamp',
  'difference',
);

