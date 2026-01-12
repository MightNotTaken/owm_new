import { Router } from 'express';

import { listPowerFactor, listPowerFactorDifference } from '../controllers';

const router = Router();

router.get('/', listPowerFactor);
router.get('/aggregate', listPowerFactor);
router.get('/difference', listPowerFactorDifference);

export default router;

