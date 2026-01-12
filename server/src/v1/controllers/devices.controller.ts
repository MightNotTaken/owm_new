import { createRangeController } from './range.helpers';

import { Device } from '../entities';

export const listDevices = createRangeController(Device, undefined, 'createdAt');

