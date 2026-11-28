// netlify/lib/comun.ts
// Funciones de ayuda compartidas por todo el CRUD (equivalen a las de config.php).
// La conexión a la base de datos ya no vive aquí: está en db/index.ts.

/** Escapa texto antes de imprimirlo en HTML (equivale a htmlspecialchars). */
export function e(valor: unknown): string {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Lee y valida un id (de ?id= o de un campo del formulario). Devuelve un entero positivo o null. */
export function leerId(valor: string | null | undefined): number | null {
  const texto = (valor ?? "").trim();
  if (!/^[0-9]+$/.test(texto)) return null;
  const id = Number(texto);
  return Number.isSafeInteger(id) && id >= 1 && id <= 2147483647 ? id : null;
}

/** Cuenta caracteres reales (como mb_strlen), no unidades UTF-16. */
function largo(texto: string): number {
  return [...texto].length;
}

/**
 * Valida los datos del formulario de usuario (se usa al crear y al editar).
 * Devuelve una lista de errores; si está vacía, los datos son correctos.
 */
export function validarUsuario(nombre: string, email: string, telefono: string): string[] {
  const errores: string[] = [];

  if (nombre === "") {
    errores.push("El nombre es obligatorio.");
  } else if (largo(nombre) > 100) {
    errores.push("El nombre no puede tener más de 100 caracteres.");
  }

  if (email === "") {
    errores.push("El correo es obligatorio.");
  } else if (largo(email) > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.push("Escribe un correo válido (máximo 100 caracteres).");
  }

  // El teléfono es opcional; si se escribe, solo números, espacios, +, - y paréntesis (máx. 15).
  if (telefono !== "" && !/^[0-9+\-() ]{7,15}$/.test(telefono)) {
    errores.push("El teléfono debe tener entre 7 y 15 caracteres (números, espacios, +, - o paréntesis).");
  }

  return errores;
}

/** Lee los campos del formulario de usuario ya recortados (equivale a trim($_POST[...] ?? '')). */
export async function leerFormularioUsuario(req: Request) {
  const datos = await req.formData();
  const campo = (nombre: string) => String(datos.get(nombre) ?? "").trim();
  return { nombre: campo("nombre"), email: campo("email"), telefono: campo("telefono") };
}

/**
 * ¿El error es por un valor duplicado (el email ya existe)?
 * En MySQL era el código 1062; en PostgreSQL es el código "23505" (unique_violation).
 */
export function esErrorDuplicado(error: unknown): boolean {
  let actual: any = error;
  for (let i = 0; actual && i < 5; i++) {
    if (actual.code === "23505") return true;
    actual = actual.cause;
  }
  return false;
}

/** Formatea la fecha como d/m/Y H:i (igual que date() en read.php), en hora del centro de México. */
export function formatearFecha(fecha: Date | null): string {
  if (!fecha) return "—";
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("es-MX", {
      timeZone: "America/Mexico_City",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(fecha)
      .map((p) => [p.type, p.value]),
  );
  return `${partes.day}/${partes.month}/${partes.year} ${partes.hour}:${partes.minute}`;
}
