const { Pool } = require('pg');
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'postgres',
  port: 5432,
});

pool.query('CREATE DATABASE proySI_FMS', (err, res) => {
  if (err) {
    console.log('Error creating database:', err.message);
  } else {
    console.log('Database created successfully');
  }
  pool.end();
});