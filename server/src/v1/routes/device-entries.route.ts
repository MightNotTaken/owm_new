import { Router } from 'express';

import { listDeviceEntries } from '../controllers';

const router = Router();

router.get('/', listDeviceEntries);

export default router;

