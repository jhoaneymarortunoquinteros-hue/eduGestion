// Probar endpoints de asistencia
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
  
  const endpoints = [
    "/api/asistencias/alertas",
    "/api/asistencias/curso/",
    "/api/asistencias/cursos",
    "/api/asistencias"
  ];
  
  console.log("=== Pruebas con Director ===\n");
  
  for (const ep of endpoints) {
    try {
      const r = await fetch(`${api}${ep}`, { headers: tok1 });
      const ct = r.headers.get("content-type");
      console.log(`${ep}: Status ${r.status} content-type: ${ct}`);
      if (r.ok) {
        const d = await r.json();
        console.log(`  -> JSON OK, keys: ${Object.keys(d).join(", ")}`);
      } else {
        const txt = await r.text();
        console.log(`  -> body: ${txt.substring(0, 150)}`);
      }
    } catch (e) {
      console.log(`${ep}: ERROR -> ${e.message.substring(0, 50)}`);
    }
  }
  
  console.log("\n=== FIN ===");
})();