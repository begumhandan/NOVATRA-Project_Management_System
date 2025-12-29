import { db, schema } from './src/db/index.js';
import { sql } from 'drizzle-orm';

async function cleanup() {
    console.log('Cleaning up activity_log...');
    try {
        // 1. Update task-related activities
        // Join activity_log with task to get projectId
        await db.execute(sql`
      UPDATE activity_log al
      JOIN task t ON al.entity_id = t.id
      SET al.project_id = t.project_id
      WHERE al.entity_type = 'task' AND al.project_id IS NULL
    `);

        console.log('Task activities updated.');

        process.exit(0);
    } catch (error) {
        console.error('Cleanup failed:', error);
        process.exit(1);
    }
}

cleanup();
