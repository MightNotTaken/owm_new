import { createRangeController, deviceIdFilter } from './range.helpers';

import { DeviceEntry } from '../entities';

export const listDeviceEntries = createRangeController(DeviceEntry, deviceIdFilter, 'createdAt');

