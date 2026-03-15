import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAuth } from '../../middleware/auth';
import {
    createHandler,
    deleteHandler,
    getOneHandler,
    listHandler,
    updateHandler,
} from '../../controllers/customers';

const router = Router();

router.get('/', asyncHandler(listHandler));
router.get('/:id', asyncHandler(getOneHandler));
router.post('/', requireAuth, asyncHandler(createHandler));
router.put('/:id', requireAuth, asyncHandler(updateHandler));
router.delete('/:id', requireAuth, asyncHandler(deleteHandler));

export default router;
