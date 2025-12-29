
import { db } from './src/index.js';
import { sql } from 'drizzle-orm';

async function checkAttachment() {
    try {
        const [rows] = await db.execute(sql`DESCRIBE attachment`);
        console.log('Columns in attachment table:', rows.map(r => r.Field));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

checkAttachment();
