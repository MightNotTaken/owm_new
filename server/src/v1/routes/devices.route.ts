import { Router } from 'express';

import { getDeviceDataByMac, listDevices } from '../controllers';

const router = Router();

router.get('/', listDevices);
router.get('/:mac/data', getDeviceDataByMac);

export default router;

