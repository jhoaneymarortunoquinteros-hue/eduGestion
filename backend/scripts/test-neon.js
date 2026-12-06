// Prueba de conexión a Neon. Uso: node test-neon.js [DATABASE_URL]
const { Client } = require("pg");

const url =
  process.argv[2] ||
  "postgresql://neondb_owner:npg_BPy2YWFag1bS@ep-shiny-forest-bbacqjn2-pooler.c-15.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const c = new Client({ connectionString: url });
c.connect()
  .then(async () => {
    const r = await c.query("SELECT current_database() AS db, current_user AS usr");
    console.log("CONECTADO a:", r.rows[0].db, "como", r.rows[0].usr);
    const t = await c.query(
      "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema='public'",
    );
    console.log("tablas en public:", t.rows[0].n);
    const v = await c.query("SELECT version()");
    console.log(v.rows[0].version.split(",")[0]);
    await c.end();
  })
  .catch((e) => {
    console.log("ERROR:", e.message);
    process.exit(1);
  });
