/**
 * Carga el esquema + datos de prueba en una base de datos PostgreSQL en la nube.
 *
 * Uso:
 *   1. Copia backend/.env.example a backend/.env
 *   2. Completa las variables DB_* (o DATABASE_URL) con los datos de Neon
 *   3. Ejecuta:  npm run db:cloud
 *
 * Por defecto ejecuta init2.sql (esquema completo con datos demo).
 * Para elegir otro archivo:  npm run db:cloud -- init.sql
 */
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
require("dotenv").config();

const archivo = process.argv[2] || "init2.sql";
const rutaSql = path.join(__dirname, "..", archivo);

if (!fs.existsSync(rutaSql)) {
  console.error(`❌ No se encontró el archivo SQL: ${rutaSql}`);
  process.exit(1);
}

// Soporta DATABASE_URL (formato de Neon) o las variables DB_* por separado
const config = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    }
  : {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT) || 5432,
      ssl: process.env.DB_SSL === "false" ? false : { rejectUnauthorized: false },
    };

const pool = new Pool(config);

const main = async () => {
  const sql = fs.readFileSync(rutaSql, "utf8");
  console.log(`⏳ Ejecutando ${archivo} (${(sql.length / 1024).toFixed(1)} KB)...`);

  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    // node-postgres permite múltiples sentencias en una sola query
    await cliente.query(sql);
    await cliente.query("COMMIT");
    console.log("✅ Esquema y datos cargados correctamente.");
  } catch (error) {
    await cliente.query("ROLLBACK");
    console.error("❌ Error al ejecutar el SQL:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    cliente.release();
    await pool.end();
  }
};

main();
