// Prueba de botones/acciones de escritura contra la API.
// Uso: node test-buttons.js [url] [usuario] [password]
const url = process.argv[2] || "https://edugestion-2ohq.onrender.com";
const user = process.argv[3] || "jhoan";
const pass = process.argv[4] || "EduGest2026#Jhoan";

let token = "";
const h = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

const resultados = [];
async function prueba(nombre, metodo, ruta, body) {
  try {
    const r = await fetch(`${url}${ruta}`, {
      method: metodo,
      headers: h(),
      body: body ? JSON.stringify(body) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    const ok = r.ok;
    resultados.push({ nombre, ok, status: r.status });
    console.log(
      `${ok ? "OK  " : "FALLO"} [${r.status}] ${nombre}${ok ? "" : " -> " + (j.message || j.error || JSON.stringify(j).slice(0, 120))}`,
    );
    return { ok, status: r.status, data: j };
  } catch (e) {
    resultados.push({ nombre, ok: false, status: 0 });
    console.log(`FALLO [RED] ${nombre} -> ${e.message}`);
    return { ok: false, status: 0, data: {} };
  }
}

(async () => {
  // 1. Login
  const lr = await fetch(`${url}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: user, password: pass }),
  });
  const lj = await lr.json();
  if (!lr.ok) {
    console.log("LOGIN FALLO:", lj.message);
    process.exit(1);
  }
  token = lj.token;
  console.log(`Login OK (${user} / ${lj.nombre_rol})\n`);

  // 2. GETs (lectura)
  await prueba("GET  estudiantes", "GET", "/api/estudiantes");
  await prueba("GET  cursos", "GET", "/api/curso/cursos");
  await prueba("GET  pagos/deudas", "GET", "/api/pagos/deudas");
  await prueba("GET  usuarios", "GET", "/api/users");
  await prueba("GET  reportes/filtros", "GET", "/api/reportes/filtros");

  // 3. POST crear estudiante (dato de prueba)
  const ci = String(Date.now()).slice(-8);
  const rude = "9" + String(Date.now()).slice(-15);
  const nuevo = await prueba("POST crear estudiante", "POST", "/api/estudiantes", {
    nombre: "ZPrueba",
    apellido: "ZBotones Test",
    ci,
    rude,
    fecha_nacimiento: "2018-06-10",
    genero: "Masculino",
    estado: "activo",
  });

  // 4. PUT editar el creado
  if (nuevo.ok && nuevo.data?.estudiante?.id_estudiante) {
    const id = nuevo.data.estudiante.id_estudiante;
    await prueba(`PUT  editar estudiante #${id}`, "PUT", `/api/estudiantes/${id}`, {
      nombre: "ZPrueba",
      apellido: "ZBotones Editado",
      ci,
      rude,
      fecha_nacimiento: "2018-06-10",
      genero: "Masculino",
      estado: "activo",
    });
    // 5. DELETE el de prueba (limpieza)
    await prueba(`DELETE estudiante #${id}`, "DELETE", `/api/estudiantes/${id}`);
  } else {
    console.log("(no se creó, se salta edit/delete)");
  }

  // 6. Otros botones comunes
  await prueba("POST usuarios (crear)", "POST", "/api/users", {
    username: "zprueba_" + ci,
    email: `z${ci}@test.local`,
    password: "Prueba12345#AA",
    id_rol: 7,
  });
  await prueba("GET  notificaciones", "GET", "/api/notifications");
  await prueba("GET  bitacora", "GET", "/api/bitacora");
  await prueba("GET  inventario", "GET", "/api/inventario/materiales");

  const fallos = resultados.filter((r) => !r.ok);
  console.log(`\n=== RESUMEN: ${resultados.length - fallos.length}/${resultados.length} OK ===`);
  if (fallos.length) {
    console.log("FALLARON:");
    fallos.forEach((f) => console.log(`  - ${f.nombre} [${f.status}]`));
  }
})();
