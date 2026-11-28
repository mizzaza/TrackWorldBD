// netlify/functions/usuarios-eliminar.mts  ->  DELETE (Delete)   [antes: delete.php]
// POST: elimina el usuario indicado y muestra el resultado.
// GET (?id=N): muestra una confirmación antes de eliminar. En PHP bastaba con abrir
// delete.php?id=N para borrar; ahora borrar exige un POST, así que un enlace abierto
// por accidente (o precargado por el navegador) ya no elimina a nadie.
import type { Config } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { usuarios } from "../../db/schema.js";
import { e, leerId } from "../lib/comun.js";
import { conManejoDeErrores, mensajes, pagina } from "../lib/plantilla.js";

const TITULO = "Eliminar usuario | TrackWorld";
const VOLVER = `      <p class="centrado"><a class="boton-primario" href="/usuarios">Volver a la lista</a></p>`;

export default conManejoDeErrores(async (req) => {
  if (req.method === "GET") {
    const id = leerId(new URL(req.url).searchParams.get("id"));
    const [user] = id === null ? [] : await db.select().from(usuarios).where(eq(usuarios.id, id));

    if (!user) {
      const error = id === null
        ? "El identificador del usuario no es válido."
        : "No se encontró el usuario que intentas eliminar (tal vez ya se había eliminado).";
      return pagina(TITULO, `    <section class="seccion">
      <h2>Eliminar usuario</h2>
${mensajes("", [error])}
${VOLVER}
    </section>`, 404);
    }

    return pagina(TITULO, `    <section class="seccion">
      <h2>Eliminar usuario</h2>
      <div class="mensaje error" role="alert">
        <p>¿Seguro que quieres eliminar a ${e(user.nombre)} (${e(user.email)})?</p>
      </div>
      <form class="centrado" method="POST" action="/usuarios/eliminar">
        <input type="hidden" name="id" value="${user.id}">
        <button class="boton-primario" type="submit">Sí, eliminar</button>
        <a class="boton-secundario" href="/usuarios">Cancelar</a>
      </form>
    </section>`);
  }

  const datos = await req.formData();
  const id = leerId(String(datos.get("id") ?? ""));
  let exito = "";
  let error = "";

  if (id === null) {
    error = "El identificador del usuario no es válido.";
  } else {
    const borrados = await db.delete(usuarios).where(eq(usuarios.id, id)).returning({ id: usuarios.id });
    if (borrados.length > 0) {
      exito = "Usuario eliminado correctamente";
    } else {
      error = "No se encontró el usuario que intentas eliminar (tal vez ya se había eliminado).";
    }
  }

  return pagina(TITULO, `    <section class="seccion">
      <h2>Eliminar usuario</h2>
${mensajes(exito, error ? [error] : [])}
${VOLVER}
    </section>`);
});

export const config: Config = {
  path: "/usuarios/eliminar",
  method: ["GET", "POST"],
};
