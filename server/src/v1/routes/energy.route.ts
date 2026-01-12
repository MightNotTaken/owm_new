import { Router } from 'express';

import { listEnergy, listEnergyDifference } from '../controllers';

const router = Router();

router.get('/', listEnergy);
router.get('/aggregate', listEnergy);
router.get('/difference', listEnergyDifference);

export default router;

