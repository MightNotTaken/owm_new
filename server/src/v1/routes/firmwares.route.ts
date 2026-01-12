import { Router } from 'express';

import { listFirmwares } from '../controllers';

const router = Router();

router.get('/', listFirmwares);

export default router;

