import { Router } from 'express';

import { listCurrent, listCurrentDifference } from '../controllers';

const router = Router();

router.get('/', listCurrent);
router.get('/aggregate', listCurrent);
router.get('/difference', listCurrentDifference);

export default router;

