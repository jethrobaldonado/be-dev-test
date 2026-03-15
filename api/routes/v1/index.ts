import { Router, Request, Response } from 'express';
import authRoutes from './auth';
import { requireAuth } from "../../middleware/auth";
const router = Router();

router.use('/auth', authRoutes);
router.get('/me', requireAuth, (req: Request, res: Response) => {
    res.json({ user: req.user });
});

export default router;