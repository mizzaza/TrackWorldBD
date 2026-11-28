// netlify/lib/plantilla.ts
// Parte superior e inferior compartidas de las páginas de usuarios
// (equivalen a encabezado.php y pie.php).
import { e } from "./comun.js";

function encabezado(titulo: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(titulo)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="encabezado">
    <a href="/index.html#inicio"><img id="logo" src="/imagenchida/logo.svg" alt="Logo de TrackWorld: pin de ubicación con globo terráqueo"></a>
    <input type="checkbox" id="menu-toggle" class="menu-toggle">
    <label for="menu-toggle" class="menu-boton" aria-label="Abrir menú">☰</label>
    <nav class="menu" aria-label="Navegación principal">
      <a href="/index.html#inicio">Inicio</a>
      <a href="/index.html#beneficios">Beneficios</a>
      <a href="/index.html#como-funciona">Cómo funciona</a>
      <a href="/index.html#empresas">Empresas</a>
      <a href="/index.html#contacto">Contacto</a>
      <a href="/usuarios">Usuarios</a>
    </nav>
  </header>

  <main>
`;
}

const pie = `
  </main>

  <footer class="pie">
    <img src="/imagenchida/icono.svg" alt="Ícono de la app TrackWorld" width="40" height="40">
    <p>trackworld.mx · @trackworldmx · #YaSéDóndeVa</p>
    <p><a href="https://www.instagram.com" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com" target="_blank" rel="noopener">Facebook</a></p>
  </footer>
</body>
</html>
`;

/** Arma la página completa: encabezado + contenido + pie. */
export function pagina(titulo: string, contenido: string, status = 200): Response {
  return new Response(encabezado(titulo) + contenido + pie, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/** Bloque de mensajes de éxito o de error (los <div class="mensaje"> de las páginas PHP). */
export function mensajes(exito: string, errores: string[]): string {
  let html = "";
  if (exito) {
    html += `      <div class="mensaje exito" role="status"><p>${e(exito)}</p></div>\n`;
  }
  if (errores.length) {
    html += `      <div class="mensaje error" role="alert">\n`;
    for (const error of errores) html += `        <p>${e(error)}</p>\n`;
    html += `      </div>\n`;
  }
  return html;
}

/**
 * Envuelve un manejador para mostrar una página de error amable si falla la base de datos
 * (equivale al bloque try/catch de la conexión en config.php).
 */
export function conManejoDeErrores(manejador: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    try {
      return await manejador(req);
    } catch (error) {
      console.error("Error al consultar la base de datos:", error);
      return pagina(
        "Error de conexión | TrackWorld",
        `    <section class="seccion">
      <h2>No se pudo conectar a la base de datos</h2>
      <div class="mensaje error" role="alert">
        <p>Ocurrió un problema al consultar la base de datos. Intenta de nuevo en unos minutos.</p>
      </div>
      <p class="centrado"><a class="boton-primario" href="/index.html">Volver al inicio</a></p>
    </section>`,
        500,
      );
    }
  };
}
