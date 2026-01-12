import { Router } from 'express';

import { listVoltagePair, listVoltagePairDifference } from '../controllers';

const router = Router();

router.get('/', listVoltagePair);
router.get('/aggregate', listVoltagePair);
router.get('/difference', listVoltagePairDifference);

export default router;

