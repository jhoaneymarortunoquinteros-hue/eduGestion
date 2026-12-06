// Prueba rápida de roles
const api = "https://edugestion-2ohq.onrender.com";

async function main() {
  // 1. Login SuperUsuario
  let lr = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "jhoan", password: "EduGest2026#Jhoan" })
  });
  let j = await lr.json();
  if (!lr.ok) { console.log("Error login jhoan:", lr.status); return; }
  let t = { Authorization: `Bearer ${j.token}`, "Content-Type": "application/json" };
  
  // Probar crear usuario (solo SuperUsuario debería funcionar)
  let crear = await fetch(`${api}/api/users`, {
    method: "POST", headers: t, body: JSON.stringify({
      username: "test_rol", email: "test@test.com", password: "Test123#", id_rol: 1
    })
  });
  let jc = await crear.json();
  console.log(`SuperUsuario crear usuario: ${crear.status} ${jc.message || jc.error}`);
  
  // 2. Login Director
  lr = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "jhoan_director", password: "EduGest2026#Director" })
  });
  j = await lr.json();
  if (!lr.ok) { console.log("Error login director"); return; }
  t = { Authorization: `Bearer ${j.token}`, "Content-Type": "application/json" };
  
  // Probar pagos (Director)
  let pagos = await fetch(`${api}/api/pagos/deudas`, { headers: t });
  console.log(`Director pagos/deudas: ${pagos.status}`);
  
  // 3. Login Estudiante
  lr = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "EduGestión", password: "EduGest2026#Alumno" })
  });
  j = await lr.json();
  if (!lr.ok) { console.log("Error login estudiante"); return; }
  t = { Authorization: `Bearer ${j.token}`, "Content-Type": "application/json" };
  
  // Estudiante intentando crear usuario (debería fallar)
  crear = await fetch(`${api}/api/users`, {
    method: "POST", headers: t, body: JSON.stringify({
      username: "test_estudiante", email: "est@test.com", password: "Test123#", id_rol: 7
    })
  });
  jc = await crear.json();
  console.log(`Estudiante crear usuario: ${crear.status} ${jc.message || jc.error}`);
  
  console.log("Prueba de roles finalizada");
}

main();