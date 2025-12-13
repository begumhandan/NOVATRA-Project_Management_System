import { db } from '../src/index.js';
import { role } from '../src/db/schema.js';
import { eq } from 'drizzle-orm';

async function seedRoles() {
    console.log('🌱 Adding seed data for roles...');

    const roles = ["Admin", "Team Lead"];

    for (const roleName of roles) {
        try {
            // Check if role exists
            const [existing] = await db.select().from(role).where(eq(role.name, roleName));

            if (!existing) {
                await db.insert(role).values({ name: roleName });
                console.log(`✅ Role created: ${roleName}`);
            } else {
                console.log(`ℹ️ Role already exists: ${roleName}`);
            }
        } catch (error) {
            console.error(`❌ Failed to seed role ${roleName}:`, error);
        }
    }

    console.log('✨ Role seeding completed.');
    process.exit(0);
}

seedRoles();
