import type { Request, Response } from 'express';
import { z } from 'zod';
import { login, register } from '../services/auth';
import { credentialsSchema } from '../schemas/auth';

export async function registerHandler(req: Request, res: Response) {
    const result = credentialsSchema.safeParse(req.body);
    if (!result.success) { res.status(400).json({ error: z.flattenError(result.error) }); return; }
    const tokens = await register(result.data.email, result.data.password);
    res.status(201).json(tokens);
}

export async function loginHandler(req: Request, res: Response) {
    const result = credentialsSchema.safeParse(req.body);
    if (!result.success) { res.status(400).json({ error: z.flattenError(result.error) }); return; }
    const tokens = await login(result.data.email, result.data.password);
    res.json(tokens);
}