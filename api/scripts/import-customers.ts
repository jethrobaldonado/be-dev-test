import fs from 'fs';
import csv from 'csv-parser';
import { db } from "../db";
import { customers } from "../db/schema";

const BATCH_SIZE = 100;
const rows: any[] = [];
const report: { id: string; fields: string[] }[] = [];

function mapRow(raw: any) {
    const emptyFields = ['first_name', 'last_name'].filter(f => !raw[f]?.trim());
    if (emptyFields.length) report.push({ id: raw.id, fields: emptyFields });

    return {
        id: Number(raw.id),
        firstName: raw.first_name || '',
        lastName: raw.last_name || '',
        email: raw.email || null,
        gender: raw.gender || null,
        ipAddress: raw.ip_address || null,
        company: raw.company || null,
        city: raw.city || null,
        title: raw.title || null,
        website: raw.website || null,
    };
}

fs.createReadStream("/data/customers.csv")
    .pipe(csv())
    .on("data", (raw) => rows.push(mapRow(raw)))
    .on("error", (err) => { console.error("CSV read failed:", err); process.exit(1); })
    .on("end", async () => {
        for (let i = 0; i < rows.length; i += BATCH_SIZE) {
            await db.insert(customers).values(rows.slice(i, i + BATCH_SIZE));
        }

        console.log(`CSV import complete: ${rows.length} rows inserted`);

        if (report.length) {
            console.warn(`\n[DATA QUALITY] ${report.length} row(s) had empty NOT NULL fields (inserted as empty string):`);
            report.forEach(r => console.warn(r));
        }

        process.exit(0);
    });