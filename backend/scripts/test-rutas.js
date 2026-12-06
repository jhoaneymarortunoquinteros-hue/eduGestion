// Prueba de rutas de asistencia
const api = "https://edugestion-2ohq.onrender.com";

(async () => {
  // 1. Login Director
  const lr1 = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "jhoan_director", password: "EduGest2026#Director" })
  });
  const j1 = await lr1.json();
  if (!lr1.ok) { console.log("Login director fallo"); return; }
  const tok1 = { Authorization: `Bearer ${j1.token}`, "Content-Type": "application/json" };
  
  // 2. Login Estudiante
  const lr2 = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "EduGestión", password: "EduGest2026#Alumno" })
  });
  const j2 = await lr2.json();
  if (!lr2.ok) { console.log("Login estudiante fallo"); return; }
  const tok2 = { Authorization: `Bearer ${j2.token}`, "Content-Type": "application/json" };
  
  const tests = [
    { name: "/api/asistencias/cursos", endpoint: "/api/asistencias/cursos" },
    { name: "/api/asistencias", endpoint: "/api/asistencias" },
    { name: "/api/notificaciones", endpoint: "/api/notificaciones" },
    { name: "/api/estudiantes", endpoint: "/api/estudiantes" }
  ];
  
  console.log("=== CON DIRECTOR ===");
  for (const t of tests) {
    try {
      const r = await fetch(`${api}${t.endpoint}`, { headers: tok1 });
      console.log(`  ${t.name}: ${r.status} ${r.ok ? 'OK' : 'FALLO'}`);
    } catch (e) {
      console.log(`  ${t.name}: ERROR ${e.message.slice(0,40)}`);
    }
  }
  
  console.log("\n=== CON ESTUDIANTE ===");
  for (const t of tests) {
    try {
      const r = await fetch(`${api}${t.endpoint}`, { headers: tok2 });
      console.log(`  ${t.name}: ${r.status} ${r.ok ? 'OK' : 'FALLO'}`);
    } catch (e) {
      console.log(`  ${t.name}: ERROR ${e.message.slice(0,40)}`);
    }
  }
  
  console.log("\n=== FIN ===");
})();