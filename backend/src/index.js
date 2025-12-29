import 'dotenv/config';
import { createPool } from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import * as schema from './db/schema.js';

// .env dosyasından bağlantı bilgilerini al
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missingVars = requiredEnvVars.filter(key => !process.env[key]);

if (missingVars.length > 0) {
    console.error(`❌ ERROR: Missing required .env variables: ${missingVars.join(', ')}`);
    process.exit(1);
}

const pool = createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

export const db = drizzle(pool, {
    schema,
    mode: 'default',
});

// Veritabanı bağlantısını test et
pool.getConnection()
    .then(connection => {
        console.log('✅ Veritabanı bağlantısı başarılı.');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Veritabanı bağlantı hatası:', err.message);
    });
