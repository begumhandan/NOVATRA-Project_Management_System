
import { db } from './src/index.js';
import { sql } from 'drizzle-orm';

async function fixDb() {
    console.log('Fixing DB...');
    try {
        // Add parent_id column
        await db.execute(sql`ALTER TABLE task ADD COLUMN parent_id int DEFAULT NULL`);
        console.log('Added parent_id column.');

        // Add size_bytes and file_type to attachment if missing? The user reported task related error so focus on that.
        // The previous error was specifically about parent_id.

        process.exit(0);
    } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') {
            console.log('Column already exists.');
        } else {
            console.error('Error:', e);
        }
        process.exit(1);
    }
}

fixDb();
