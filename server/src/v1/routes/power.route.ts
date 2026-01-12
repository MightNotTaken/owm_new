import { Router } from 'express';

import { listPower, listPowerDifference } from '../controllers';

const router = Router();

router.get('/', listPower);
router.get('/aggregate', listPower);
router.get('/difference', listPowerDifference);

export default router;

