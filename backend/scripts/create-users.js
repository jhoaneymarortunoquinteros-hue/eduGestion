// Script para crear usuarios con roles y contraseñas especificadas
require('dotenv').config();
const { Client } = require('pg');

const client = new Client({ connectionString: process.env.DATABASE_URL });
client.connect();

const users = [
  // SuperUsuario
  { username: 'EduGest', password: 'EduGest2026#', id_rol: 1, email: 'super@test.com' },
  // Director
  { username: 'Director', password: 'Director#2026', id_rol: 2, email: 'director@test.com' },
  // Estudiante
  { username: 'Estudiante', password: 'Estudiante#2026', id_rol: 15, email: 'estudiante@test.com' },
  // Profesor
  { username: 'profesor', password: 'profesor#2026', id_rol: 3, email: 'profesor@test.com' },
  // Administrativo
  { username: 'admi', password: 'admi#2026', id_rol: 4, email: 'admin@test.com' }
];

const crearUsuario = async (user) => {
  try {
    // Hashear la password usando crypt (PostgreSQL)
    const passwordHash = await client.query(
      `SELECT crypt(\$1, gen_salt('bf', 10)) AS hash`,
      [user.password]
    );
    
    const hash = passwordHash.rows[0].hash;
    
    // Insertar usuario
    const result = await client.query(
      `INSERT INTO usuario (username, password_hash, id_rol, email, estado, intentos_fallidos, bloqueado_hasta) 
       VALUES (\$1, \$2, \$3, \$4, TRUE, 0, NULL) 
       RETURNING id_usuario, username, email, id_rol, estado`,
      [user.username, hash, user.id_rol, user.email]
    );
    
    console.log(`✅ Usuario creado: ${user.username} (rol ${user.id_rol}) - ID: ${result.rows[0].id_usuario}`);
  } catch (err) {
    // Verificar si el usuario ya existe
    const check = await client.query(
      `SELECT id_usuario FROM usuario WHERE username = \$1`,
      [user.username]
    );
    
    if (check.rows.length > 0) {
      console.log(`⚠️ Usuario ya existe: ${user.username} - actualizando...`);
      await client.query(
        `UPDATE usuario SET password_hash = crypt(\$1, gen_salt('bf', 10)), email = \$2, id_rol = \$3, estado = TRUE 
         WHERE username = \$4`,
        [user.password, user.email, user.id_rol, user.username]
      );
      console.log(`✅ Usuario actualizado: ${user.username}`);
    } else {
      console.log(`❌ Error al crear ${user.username}: ${err.message}`);
    }
  }
};

const main = async () => {
  try {
    await client.query('BEGIN');
    
    for (const user of users) {
      await crearUsuario(user);
    }
    
    await client.query('COMMIT');
    console.log('\n=== Todos los usuarios procesados ===');
  } catch (err) {
    await client.query('ROLLBACK');
    console.log('❌ Error en transacción:', err.message);
  } finally {
    await client.end();
  }
};

main();