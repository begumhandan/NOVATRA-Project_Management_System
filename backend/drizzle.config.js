import dotenv from "dotenv";
dotenv.config();
import { defineConfig } from "drizzle-kit";

export default defineConfig({
    schema: "./src/db/schema.js",
    out: "./drizzle",
    dialect: "mysql",
    dbCredentials: {
        host: process.env.DB_HOST ?? "", // localhost yerine ip kullanabilirsin
        port: Number(process.env.DB_PORT), // default MySQL portu
        user: process.env.DB_USER, // MySQL kullanıcı adı
        password: process.env.DB_PASSWORD, // şifren yoksa undefined
        database: process.env.DB_NAME ?? "", // Workbench'te bağlı olduğun veritabanı
    },
});
