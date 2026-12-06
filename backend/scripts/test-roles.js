// Prueba de roles contra la API
const api = "https://edugestion-2ohq.onrender.com";
const users = [
  ["jhoan", "EduGest2026#Jhoan", "SuperUsuario"],
  ["jhoan_director", "EduGest2026#Director", "Director"],
  ["jhoan_admin", "EduGest2026#Admin", "Administrativo"],
  ["jhoan_profesor", "EduGest2026#Profesor", "Profesor"],
  ["jhoan_docente", "EduGest2026#Docente", "Docente"],
  ["jhoan_ayudante", "EduGest2026#Ayudante", "Ayudante"],
  ["EduGestión", "EduGest2026#Alumno", "Estudiante"]
];

async function testar() {
  for (const [user, pass, rolExpected] of users) {
    try {
      const lr = await fetch(`${api}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass })
      });
      const lj = await lr.json();
      if (!lr.ok) {
        console.log(`LOGIN ${rolExpected} (${user}) -> ${lr.status} ${lj.message || ""}`);
        continue;
      }
      const token = lj.token;
      const tok = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
      
      // Probar algunos endpoints clave
      const endpoints = [
        "/api/estudiantes",
        "/api/curso/cursos",
        "/api/pagos/deudas",
        "/api/reportes/filtros"
      ];
      
      let okCount = 0;
      for (const ep of endpoints) {
        try {
          const r = await fetch(`${api}${ep}`, { headers: tok });
          if (r.status >= 200 && r.status < 500) okCount++;
        } catch { /* falla silenciosamente */ }
      }
      console.log(`LOGIN ${rolExpected} (${user}) -> OK ${lj.nombre_rol} | endpoints OK: ${okCount}/${endpoints.length}`);
    } catch (e) {
      console.log(`LOGIN ${rolExpected} (${user}) -> ERROR: ${e.message.slice(0,80)}`);
    }
  }
}

testar();