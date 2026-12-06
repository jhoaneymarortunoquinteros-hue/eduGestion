// Probar logins con nuevas credenciales
const api = "https://edugestion-2ohq.onrender.com";

const accounts = [
  { name: "SuperUsuario (EduGest)", user: "EduGest", pass: "EduGest2026#" },
  { name: "Director (Director)", user: "Director", pass: "Director#2026" },
  { name: "Estudiante (Estudiante)", user: "Estudiante", pass: "Estudiante#2026" },
  { name: "Profesor (profesor)", user: "profesor", pass: "profesor#2026" },
  { name: "Administrativo (admi)", user: "admi", pass: "admi#2026" }
];

(async () => {
  console.log("=== Pruebas de Login ===\n");
  
  for (const a of accounts) {
    try {
      const r = await fetch(`${api}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: a.user, password: a.pass })
      });
      const j = await r.json();
      if (r.ok) {
        console.log(`✅ ${a.name} -> OK (${j.nombre_rol})`);
      } else {
        console.log(`❌ ${a.name} -> ${r.status} ${j.message || j.error}`);
      }
    } catch (e) {
      console.log(`❌ ${a.name} -> ERROR: ${e.message.slice(0, 50)}`);
    }
  }
  
  console.log("\n=== Fin de pruebas ===");
})();