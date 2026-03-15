import { Router } from 'express';
import { asyncHandler } from '../../middleware/asyncHandler';
import { registerHandler, loginHandler } from '../../controllers/auth';

const router = Router();

router.post('/register', asyncHandler(registerHandler));
router.post('/login', asyncHandler(loginHandler));
export default router;