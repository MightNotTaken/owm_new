import { Router } from 'express';

import { listWater, listWaterDifference } from '../controllers';

const router = Router();

router.get('/', listWater);
router.get('/aggregate', listWater);
router.get('/difference', listWaterDifference);

export default router;

