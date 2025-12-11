import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";

// You can specify any property from the mysql2 connection options
if (!process.env.DATABASE_URL) {
    console.error("❌ ERROR: DATABASE_URL is not set in .env file.");
    console.error("Please create a .env file based on .env.example");
    process.exit(1);
}

export const db = drizzle({ connection: { uri: process.env.DATABASE_URL } });
