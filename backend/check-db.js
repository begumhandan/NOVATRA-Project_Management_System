
import { db } from './src/index.js';
import { sql } from 'drizzle-orm';

async function checkColumns() {
    try {
        const [rows] = await db.execute(sql`DESCRIBE task`);
        console.log('Columns in task table:', rows.map(r => r.Field));

        // Check for parent_id specifically
        const hasParentId = rows.some(r => r.Field === 'parent_id');
        console.log('Has parent_id:', hasParentId);

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

checkColumns();
