import { Router } from 'express';
import { deleteType, listTypes, saveType, updateType } from '../controllers';

const router = Router();

router.get('/', listTypes);
router.post('/', saveType);
router.put('/:id', updateType);
router.delete('/:name', deleteType);

export default router;


