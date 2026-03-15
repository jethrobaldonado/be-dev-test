import { z } from 'zod';

export const listSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().optional(),
    sortBy: z
        .enum(['id', 'firstName', 'lastName', 'email', 'company', 'city', 'createdAt'])
        .default('id'),
    sortDir: z.enum(['asc', 'desc']).default('asc'),
});

export const customerBodySchema = z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.email().optional().nullable(),
    gender: z.string().optional().nullable(),
    ipAddress: z.string().optional().nullable(),
    company: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    title: z.string().optional().nullable(),
    website: z.string().optional().nullable(),
});
