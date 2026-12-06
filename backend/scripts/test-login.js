// Prueba de login contra la API. Uso: node test-login.js <url> <username> <password>
const url = process.argv[2] || "https://edugestion-2ohq.onrender.com";
const [user, pass] = process.argv.slice(3);

const cuentas = user
  ? [[user, pass]]
  : [
      ["EduGestión", "EduGest2026#Alumno"],
      ["jhoan", "EduGest2026#Jhoan"],
      ["jhoan_director", "EduGest2026#Director"],
      ["jhoan_admin", "EduGest2026#Admin"],
    ];

(async () => {
  for (const [u, p] of cuentas) {
    try {
      const r = await fetch(`${url}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: u, password: p }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        console.log(`LOGIN "${u}": OK -> rol ${j.nombre_rol}`);
      } else {
        console.log(`LOGIN "${u}": ${r.status} -> ${j.message || JSON.stringify(j)}`);
      }
    } catch (e) {
      console.log(`LOGIN "${u}": ERROR RED -> ${e.message}`);
    }
  }
})();
