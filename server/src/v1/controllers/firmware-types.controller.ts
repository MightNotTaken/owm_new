import { createRangeController } from './range.helpers';

import { FirmwareType } from '../entities';

export const listFirmwareTypes = createRangeController(FirmwareType, undefined, 'createdAt');

