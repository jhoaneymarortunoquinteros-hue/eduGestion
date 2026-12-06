// Verificar payload del token Profesor
const api = "https://edugestion-2ohq.onrender.com";

fetch(`${api}/api/auth/login`, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ username: "profesor", password: "profesor#2026" })
})
.then(r => r.json())
.then(j => {
  console.log('Token payload:');
  console.log('  role:', j.role);
  console.log('  nombre_rol:', j.nombre_rol);
  console.log('  id_rol:', j.id_rol);
  console.log('  todas las keys:', Object.keys(j));
})
.catch(e => console.log('Error:', e.message));