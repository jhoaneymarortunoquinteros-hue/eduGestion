// Prueba de rutas de asistencia descomentadas
const api = "https://edugestion-2ohq.onrender.com";

(async () => {
  // 1. Login Director
  const lr1 = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "jhoan_director", password: "EduGest2026#Director" })
  });
  const j1 = await lr1.json();
  if (!lr1.ok) { console.log("Login director FALLO"); process.exit(1); }
  const tok1 = { Authorization: `Bearer ${j1.token}`, "Content-Type": "application/json" };
  
  // 2. Login Estudiante (para comparar)
  const lr2 = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "EduGestión", password: "EduGest2026#Alumno" })
  });
  const j2 = await lr2.json();
  if (!lr2.ok) { console.log("Login estudiante FALLO"); process.exit(1); }
  const tok2 = { Authorization: `Bearer ${j2.token}`, "Content-Type": "application/json" };
  
  const endpoints = [
    "/api/asistencias/alertas",
    "/api/asistencias/curso/",
    "/api/asistencias/cursos"
  ];
  
  console.log("=== Pruebas con Director (jhoan_director) ===");
  for (const ep of endpoints) {
    try {
      const r = await fetch(`${api}${ep}`, { headers: tok1 });
      console.log(`  ${ep}: ${r.status} ${r.ok ? 'OK' : 'FALLO'} ${r.status >= 500 ? '(server error)' : ''}`);
    } catch (e) {
      console.log(`  ${ep}: ERROR -> ${e.message.slice(0,60)}`);
    }
  }
  
  console.log("\n=== Pruebas con Estudiante (EduGestión) ===");
  for (const ep of endpoints) {
    try {
      const r = await fetch(`${api}${ep}`, { headers: tok2 });
      console.log(`  ${ep}: ${r.status} ${r.ok ? 'OK' : 'FALLO'}`);
    } catch (e) {
      console.log(`  ${ep}: ERROR -> ${e.message.slice(0,60)}`);
    }
  }
  
  console.log("\n=== FIN ===");
})();