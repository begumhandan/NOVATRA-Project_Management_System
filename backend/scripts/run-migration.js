
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { db } from '../src/index.js';

async function main() {
    console.log('⏳ Starting migration...');
    try {
        await migrate(db, { migrationsFolder: './drizzle' });
        console.log('✅ Migration completed successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
    process.exit(0);
}

main();
