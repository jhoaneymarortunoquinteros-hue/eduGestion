// Probar routes localmente
const express = require('express');
const router = require('../src/routes/asistenciaRoutes.js');
const app = express();
app.use('/api/asistencias', router);
app.get('/health', (req, res) => res.json({ ok: true }));

const server = app.listen(9999, () => {
  console.log('Servidor de prueba en puerto 9999');
  
  const http = require('http');
  http.get('http://localhost:9999/api/asistencias/cursos', (res) => {
    let d = '';
    res.on('data', chunk => d += chunk);
    res.on('end', () => {
      console.log('Status:', res.statusCode);
      console.log('Body:', d.substring(0, 200));
      server.close();
    });
  });
});