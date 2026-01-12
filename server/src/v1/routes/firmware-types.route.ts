import { Router } from 'express';

import { listFirmwareTypes } from '../controllers';

const router = Router();

router.get('/', listFirmwareTypes);

export default router;

