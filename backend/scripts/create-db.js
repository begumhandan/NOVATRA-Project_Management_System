import 'dotenv/config';
import { createConnection } from 'mysql2/promise';

async function createDb() {
    try {
        const connection = await createConnection({
            host: process.env.DB_HOST || "localhost",
            port: Number(process.env.DB_PORT || 3306),
            user: process.env.DB_USER || "root",
            password: process.env.DB_PASSWORD || "",
        });

        const dbName = process.env.DB_NAME || "novatra_db";
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        console.log(`Database '${dbName}' created or already exists.`);
        await connection.end();
    } catch (error) {
        console.error('Database creation failed:', error);
        process.exit(1);
    }
}

createDb();
