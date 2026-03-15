import { eq, ilike, or, sql, asc, desc } from 'drizzle-orm';
import { db } from '../db';
import { customers } from '../db/schema';

export type CustomerInsert = typeof customers.$inferInsert;
export type CustomerSelect = typeof customers.$inferSelect;

export interface ListOptions {
    page: number;
    limit: number;
    search?: string;
    sortBy?: keyof CustomerSelect;
    sortDir?: 'asc' | 'desc';
}

export async function listCustomers({ page, limit, search, sortBy = 'id', sortDir = 'asc' }: ListOptions) {
    const offset = (page - 1) * limit;

    const where = search
        ? or(
            ilike(customers.firstName, `%${search}%`),
            ilike(customers.lastName, `%${search}%`),
            ilike(customers.email, `%${search}%`),
            ilike(customers.company, `%${search}%`),
            ilike(customers.city, `%${search}%`),
        )
        : undefined;

    const orderCol = customers[sortBy] ?? customers.id;
    const order = sortDir === 'desc' ? desc(orderCol) : asc(orderCol);

    const [rows, [{ count }]] = await Promise.all([
        db.select().from(customers).where(where).orderBy(order).limit(limit).offset(offset),
        db.select({ count: sql<number>`count(*)::int` }).from(customers).where(where),
    ]);

    return { data: rows, total: count };
}

export async function getCustomerById(id: number) {
    const [row] = await db.select().from(customers).where(eq(customers.id, id));
    return row ?? null;
}

export async function createCustomer(values: Omit<CustomerInsert, 'id' | 'createdAt' | 'updatedAt'>) {
    const [row] = await db.insert(customers).values(values).returning();
    return row;
}

export async function updateCustomer(id: number, values: Partial<Omit<CustomerInsert, 'id' | 'createdAt' | 'updatedAt'>>) {
    const [row] = await db
        .update(customers)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(customers.id, id))
        .returning();
    return row ?? null;
}

export async function deleteCustomer(id: number) {
    const [row] = await db.delete(customers).where(eq(customers.id, id)).returning();
    return row ?? null;
}

export async function upsertCustomers(rows: Omit<CustomerInsert, 'createdAt' | 'updatedAt'>[]) {
    if (rows.length === 0) return 0;
    await db
        .insert(customers)
        .values(rows)
        .onConflictDoUpdate({
            target: customers.email,
            set: {
                firstName: sql`excluded.first_name`,
                lastName: sql`excluded.last_name`,
                gender: sql`excluded.gender`,
                ipAddress: sql`excluded.ip_address`,
                company: sql`excluded.company`,
                city: sql`excluded.city`,
                title: sql`excluded.title`,
                website: sql`excluded.website`,
                updatedAt: sql`now()`,
            },
        });
    return rows.length;
}
