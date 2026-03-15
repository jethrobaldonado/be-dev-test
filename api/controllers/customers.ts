import type { Request, Response } from 'express';
import { z } from 'zod';
import {
    createCustomer,
    deleteCustomer,
    getCustomerById,
    listCustomers,
    updateCustomer,
    type CustomerSelect,
} from '../repositories/customers';
import { listSchema, customerBodySchema } from '../schemas/customers';

function parseId(raw: string | string[]) {
    const id = Number(Array.isArray(raw) ? raw[0] : raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function flatError(err: z.ZodError) {
    return z.flattenError(err);
}

export async function listHandler(req: Request, res: Response) {
    const result = listSchema.safeParse(req.query);
    if (!result.success) { res.status(400).json({ error: flatError(result.error) }); return; }

    const { page, limit, search, sortBy, sortDir } = result.data;
    const { data, total } = await listCustomers({
        page,
        limit,
        search,
        sortBy: sortBy as keyof CustomerSelect,
        sortDir,
    });

    res.json({ data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}

export async function getOneHandler(req: Request, res: Response) {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ error: 'Invalid id' }); return; }

    const customer = await getCustomerById(id);
    if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }

    res.json(customer);
}

export async function createHandler(req: Request, res: Response) {
    const result = customerBodySchema.safeParse(req.body);
    if (!result.success) { res.status(400).json({ error: flatError(result.error) }); return; }

    const customer = await createCustomer(result.data);
    res.status(201).json(customer);
}

export async function updateHandler(req: Request, res: Response) {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ error: 'Invalid id' }); return; }

    const result = customerBodySchema.partial().safeParse(req.body);
    if (!result.success) { res.status(400).json({ error: flatError(result.error) }); return; }

    const customer = await updateCustomer(id, result.data);
    if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }

    res.json(customer);
}

export async function deleteHandler(req: Request, res: Response) {
    const id = parseId(req.params.id);
    if (!id) { res.status(400).json({ error: 'Invalid id' }); return; }

    const customer = await deleteCustomer(id);
    if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }

    res.status(204).send();
}
