// Verifica los 7 usuarios jhoan* en Neon. Uso: node verify-users-neon.js
const { Client } = require("pg");
require("dotenv").config();

const esperado = {
  jhoan: "EduGest2026#Jhoan",
  jhoan_director: "EduGest2026#Director",
  jhoan_admin: "EduGest2026#Admin",
  jhoan_profesor: "EduGest2026#Profesor",
  jhoan_docente: "EduGest2026#Docente",
  jhoan_ayudante: "EduGest2026#Ayudante",
  jhoan_estudiante: "EduGest2026#Alumno",
};

const c = new Client({ connectionString: process.env.DATABASE_URL });
c.connect()
  .then(async () => {
    const t = await c.query(
      "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema='public'",
    );
    console.log("tablas:", t.rows[0].n);

    const u = await c.query(
      "SELECT u.username, r.nombre_rol FROM usuario u JOIN rol r ON r.id_rol = u.id_rol WHERE u.username LIKE 'jhoan%' ORDER BY u.username",
    );
    console.log("usuarios jhoan*:", u.rows.length);

    let todoOk = true;
    for (const [user, pass] of Object.entries(esperado)) {
      const r = await c.query(
        "SELECT (password_hash = crypt($1, password_hash)) AS ok, estado, intentos_fallidos, bloqueado_hasta FROM usuario WHERE username = $2",
        [pass, user],
      );
      if (r.rows.length === 0) {
        console.log(`  ${user}: NO EXISTE`);
        todoOk = false;
      } else {
        const { ok, estado, intentos_fallidos, bloqueado_hasta } = r.rows[0];
        const rol = u.rows.find((x) => x.username === user)?.nombre_rol;
        console.log(
          `  ${user}: password=${ok ? "OK" : "MALA"} rol=${rol} activo=${estado} intentos=${intentos_fallidos} bloqueado=${bloqueado_hasta ?? "no"}`,
        );
        if (!ok || !estado) todoOk = false;
      }
    }
    console.log(todoOk ? "TODO OK" : "HAY PROBLEMAS");
    await c.end();
  })
  .catch((e) => {
    console.log("ERROR:", e.message);
    process.exit(1);
  });
