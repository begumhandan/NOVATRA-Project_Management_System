import { db } from './src/db/index.js';
import { sql } from 'drizzle-orm';

async function addProjectIdColumn() {
    console.log('Adding projectId column to activity_log table...');
    try {
        // Check if column exists first
        const [columns] = await db.execute(sql`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'activity_log' 
      AND COLUMN_NAME = 'project_id'
    `);

        if (columns.length > 0) {
            console.log('projectId column already exists.');
        } else {
            await db.execute(sql`
        ALTER TABLE activity_log 
        ADD COLUMN project_id INT NULL
      `);
            console.log('projectId column added successfully.');

            // Add index
            await db.execute(sql`
        CREATE INDEX activity_project_idx ON activity_log (project_id)
      `);
            console.log('Index created.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

addProjectIdColumn();
