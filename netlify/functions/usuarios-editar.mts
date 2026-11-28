// netlify/functions/usuarios-editar.mts  ->  UPDATE (Update)   [antes: update.php]
// Muestra un formulario con los datos actuales del usuario (?id=N) y los actualiza al guardar.
import type { Config } from "@netlify/functions";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { usuarios } from "../../db/schema.js";
import { e, esErrorDuplicado, leerFormularioUsuario, leerId, validarUsuario } from "../lib/comun.js";
import { conManejoDeErrores, mensajes, pagina } from "../lib/plantilla.js";

const TITULO = "Editar usuario | TrackWorld";

export default conManejoDeErrores(async (req) => {
  let exito = "";
  let errores: string[] = [];

  const id = leerId(new URL(req.url).searchParams.get("id"));
  const [encontrado] = id === null ? [] : await db.select().from(usuarios).where(eq(usuarios.id, id));

  if (!encontrado) {
    return pagina(
      TITULO,
      `    <section class="seccion">
      <h2>Editar usuario</h2>
      <div class="mensaje error" role="alert">
        <p>${id === null ? "El identificador del usuario no es válido." : `No existe un usuario con el ID ${id}.`}</p>
      </div>
      <p class="centrado"><a class="boton-primario" href="/usuarios">Volver a la lista</a></p>
    </section>`,
      404,
    );
  }

  const user = { nombre: encontrado.nombre, email: encontrado.email, telefono: encontrado.telefono ?? "" };

  if (req.method === "POST") {
    // El formulario muestra lo que la persona escribió (se haya guardado o no).
    Object.assign(user, await leerFormularioUsuario(req));
    errores = validarUsuario(user.nombre, user.email, user.telefono);

    if (!errores.length) {
      try {
        await db
          .update(usuarios)
          .set({ nombre: user.nombre, email: user.email, telefono: user.telefono === "" ? null : user.telefono })
          .where(eq(usuarios.id, encontrado.id));

        exito = "Usuario actualizado correctamente";
      } catch (error) {
        if (!esErrorDuplicado(error)) throw error;
        errores.push("Ya existe otro usuario registrado con ese correo.");
      }
    }
  }

  return pagina(
    TITULO,
    `    <section class="seccion">
      <h2>Editar usuario</h2>

${mensajes(exito, errores)}
      <form class="formulario tarjeta" method="POST" action="/usuarios/editar?id=${encontrado.id}">
        <label for="nombre">Nombre</label>
        <input type="text" id="nombre" name="nombre" maxlength="100" required value="${e(user.nombre)}">

        <label for="email">Email</label>
        <input type="email" id="email" name="email" maxlength="100" required value="${e(user.email)}">

        <label for="telefono">Teléfono (opcional)</label>
        <input type="tel" id="telefono" name="telefono" maxlength="15" value="${e(user.telefono)}">

        <div class="fila-botones">
          <button class="boton-primario" type="submit">Actualizar</button>
          <a class="boton-secundario" href="/usuarios">Volver a la lista</a>
        </div>
      </form>
    </section>`,
  );
});

export const config: Config = {
  path: "/usuarios/editar",
  method: ["GET", "POST"],
};
