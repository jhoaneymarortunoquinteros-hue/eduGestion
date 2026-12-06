const { Pool } = require('pg');
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'postgres',
  port: 5432,
});

pool.query('SELECT datname FROM pg_database', (err, res) => {
  if (err) {
    console.log('Error querying databases:', err.message);
  } else {
    console.log('Databases:', res.rows.map(r => r.datname));
    const dbExists = res.rows.some(r => r.datname === 'proySI_FMS');
    if (!dbExists) {
      pool.query('CREATE DATABASE proySI_FMS', (err2, res2) => {
        if (err2) console.log('Error creating DB:', err2.message);
        else console.log('Database proySI_FMS created');
      });
    } else {
      console.log('Database proySI_FMS already exists');
    }
  }
  pool.end();
});