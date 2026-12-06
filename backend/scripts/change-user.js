// Cambia username y password de un usuario. Uso: node change-user.js <username_actual> <nuevo_username> <nueva_password>
const { Client } = require("pg");
require("dotenv").config();

const [viejo, nuevo, pass] = process.argv.slice(2);
if (!viejo || !nuevo || !pass) {
  console.log("Uso: node change-user.js <actual> <nuevo_username> <nueva_password>");
  process.exit(1);
}

const c = new Client({ connectionString: process.env.DATABASE_URL });
c.connect()
  .then(async () => {
    const antes = await c.query(
      "SELECT id_usuario, username, estado FROM usuario WHERE username = $1",
      [viejo],
    );
    if (antes.rows.length === 0) {
      console.log("NO EXISTE el usuario:", viejo);
      await c.end();
      return;
    }
    const id = antes.rows[0].id_usuario;

    // Colisión de username?
    const col = await c.query(
      "SELECT id_usuario FROM usuario WHERE username = $1 AND id_usuario != $2",
      [nuevo, id],
    );
    if (col.rows.length > 0) {
      console.log("YA EXISTE otro usuario con el username:", nuevo);
      await c.end();
      return;
    }

    await c.query(
      `UPDATE usuario
          SET username = $1,
              password_hash = crypt($2, gen_salt('bf', 10)),
              intentos_fallidos = 0,
              bloqueado_hasta = NULL,
              estado = TRUE
        WHERE id_usuario = $3`,
      [nuevo, pass, id],
    );

    const despues = await c.query(
      `SELECT u.username, u.estado, u.intentos_fallidos, r.nombre_rol,
              (u.password_hash = crypt($1, u.password_hash)) AS pass_ok
         FROM usuario u JOIN rol r ON r.id_rol = u.id_rol
        WHERE u.id_usuario = $2`,
      [pass, id],
    );
    const d = despues.rows[0];
    console.log("CAMBIADO:");
    console.log("  username :", d.username, d.username === nuevo ? "OK" : "MISMATCH");
    console.log("  password :", d.pass_ok ? "OK" : "MALA");
    console.log("  rol      :", d.nombre_rol);
    console.log("  activo   :", d.estado, "| intentos:", d.intentos_fallidos);
    await c.end();
  })
  .catch((e) => {
    console.log("ERROR:", e.message);
    process.exit(1);
  });
