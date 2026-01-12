import { Router } from 'express';
import {
  addRectangle,
  deleteRectangle,
  listRectangles,
  updateRectangle,
} from '../controllers';

const router = Router();

router.get('/', listRectangles);
router.post('/', addRectangle);
router.put('/:id', updateRectangle);
router.delete('/:id', deleteRectangle);

export default router;

