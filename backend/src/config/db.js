const { Pool } = require('pg');
require('dotenv').config();

// Prioriza DATABASE_URL (formato que entregan Neon, Render, etc.)
// y soporta las variables DB_* por separado para uso local.
const crearPool = () => {
    if (process.env.DATABASE_URL) {
        return new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: { rejectUnauthorized: false },
        });
    }

    return new Pool({
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT) || 5432,
        // En la nube casi todos los proveedores exigen SSL
        ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
    });
};

const pool = crearPool();

module.exports = pool;
