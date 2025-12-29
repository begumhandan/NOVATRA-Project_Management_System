import 'dotenv/config';
import { createPool } from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import * as schema from './schema.js';

// .env içinde şunlar olmalı:
// DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME

// mysql2/promise createPool SENKRON bir Pool döner, await gerekmez
const pool = createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "root",
    database: process.env.DB_NAME || "novatra_db",
});

// Drizzle instance
export const db = drizzle(pool, {
    schema,
    mode: 'default',
});

// Schema'yı da dışarı verelim ki controller'lar kullanabilsin
export { schema };
