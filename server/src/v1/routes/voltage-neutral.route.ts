import { Router } from 'express';

import { listVoltageNeutral, listVoltageNeutralDifference } from '../controllers';

const router = Router();

router.get('/', listVoltageNeutral);
router.get('/aggregate', listVoltageNeutral);
router.get('/difference', listVoltageNeutralDifference);

export default router;

