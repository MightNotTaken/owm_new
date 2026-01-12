import { createRangeController } from './range.helpers';

import { Firmware } from '../entities';

export const listFirmwares = createRangeController(Firmware, undefined, 'createdAt');

