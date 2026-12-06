// Prueba completa de router asistencia
const express = require('express');
const router = require('../src/routes/asistenciaRoutes.js');
const app = express();
app.use('/api/asistencias', router);
app.get('/health', (req, res) => res.json({ ok: true }));

const server = app.listen(3005, () => {
  console.log('Servidor en puerto 3005');
  
  const http = require('http');
  
  // Test 1: Sin token
  http.get('http://localhost:3005/api/asistencias/cursos', (res) => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
      console.log('Test 1 - SIN token: Status', res.statusCode);
      
      // Test 2: Con token inválido
      const req2 = http.request({
        hostname: 'localhost', port: 3005, path: '/api/asistencias/cursos', method: 'GET',
        headers: { Authorization: 'Bearer token-inesperado' }
      }, (res2) => {
        let d2 = '';
        res2.on('data', c => d2 += c);
        res2.on('end', () => {
          console.log('Test 2 - CON token inválido: Status', res2.statusCode);
          
          // Test 3: Verificar ruta /curso/:id_curso (GET)
          const req3 = http.request({
            hostname: 'localhost', port: 3005, path: '/api/asistencias/curso/1', method: 'GET',
            headers: { Authorization: 'Bearer token-inesperado' }
          }, (res3) => {
            let d3 = '';
            res3.on('data', c => d3 += c);
            res3.on('end', () => {
              console.log('Test 3 - /curso/1: Status', res3.statusCode);
              server.close();
            });
          });
          req3.end();
        });
      });
      req2.end();
    });
  });
});