// Probar directamente contra el backend express
const express = require('express');
const app = express();
app.use(express.json());
const { verificarToken, esAdminDirectorOSecretaria } = require('./src/middlewares/authMiddleware');

// Middleware de token simple para pruebas
app.use((req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Sin token' });
  }
  try {
    const jwt = require('jsonwebtoken');
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'test');
    req.usuario = payload;
    next();
  } catch (e) {
    return res.status(403).json({ message: 'Token inválido' });
  }
});

// Ruta de prueba
app.get('/test-calificaciones', esAdminDirectorOSecretaria, (req, res) => {
  res.json({ message: 'OK - Tiene permiso', role: req.usuario.role });
});

const server = app.listen(3006, () => {
  console.log('Servidor de prueba en puerto 3006');
  
  // Probar con un token simulado (usaremos la estrategia de verification manual)
  const http = require('http');
  
  // Test 1: Director (role: 2)
  const reqDir = http.request({
    hostname: 'localhost', port: 3006, path: '/test-calificaciones', method: 'GET',
    headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mockdirector' }
  }, (res) => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
      console.log('Director: Status', res.statusCode, '-', d.substring(0, 100));
      
      // Test 2: Profesor (role: 3)
      const reqProf = http.request({
        hostname: 'localhost', port: 3006, path: '/test-calificaciones', method: 'GET',
        headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mockprofesor' }
      }, (res2) => {
        let d2 = '';
        res2.on('data', c => d2 += c);
        res2.on('end', () => {
          console.log('Profesor: Status', res2.statusCode, '-', d2.substring(0, 100));
          server.close();
        });
      });
      reqProf.end();
    });
  });
  reqDir.end();
});
"