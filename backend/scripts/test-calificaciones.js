// Probar acceso Director a reportes/calificaciones
const api = "https://edugestion-2ohq.onrender.com";

(async () => {
  // 1. Login Director
  const lr1 = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "Director", password: "Director#2026" })
  });
  const j1 = await lr1.json();
  if (!lr1.ok) { console.log("Login director fallo"); return; }
  const tok1 = { Authorization: "Bearer " + j1.token, "Content-Type": "application/json" };
  
  // 2. Login Profesor
  const lr2 = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "profesor", password: "profesor#2026" })
  });
  const j2 = await lr2.json();
  if (!lr2.ok) { console.log("Login profesor fallo"); return; }
  const tok2 = { Authorization: "Bearer " + j2.token, "Content-Type": "application/json" };
  
  // 3. Login Estudiante
  const lr3 = await fetch(`${api}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "Estudiante", password: "Estudiante#2026" })
  });
  const j3 = await lr3.json();
  if (!lr3.ok) { console.log("Login estudiante fallo"); return; }
  const tok3 = { Authorization: "Bearer " + j3.token, "Content-Type": "application/json" };
  
  const tests = [
    { name: "Director", endpoint: "/api/reportes/calificaciones", tok: tok1 },
    { name: "Profesor", endpoint: "/api/reportes/calificaciones", tok: tok2 },
    { name: "Estudiante", endpoint: "/api/reportes/calificaciones", tok: tok3 }
  ];
  
  console.log("=== Pruebas de acceso a /api/reportes/calificaciones ===\n");
  
  for (const { name, endpoint, tok } of tests) {
    try {
      const r = await fetch(`${api}${endpoint}`, { headers: tok });
      console.log(`  ${name}: Status ${r.status} ${r.ok ? 'OK' : 'FALLO'}`);
      if (!r.ok) {
        const d = await r.json();
        console.log(`    -> ${d.message || d.error}`);
      }
    } catch (e) {
      console.log(`  ${name}: ERROR -> ${e.message.slice(0,50)}`);
    }
  }
  
  console.log("\n=== FIN ===");
})();