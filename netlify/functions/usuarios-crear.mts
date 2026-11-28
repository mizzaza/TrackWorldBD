// netlify/functions/usuarios-crear.mts  ->  INSERT (Create)   [antes: create.php]
// Formulario para registrar un usuario nuevo y guardarlo en la base de datos.
import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { usuarios } from "../../db/schema.js";
import { e, esErrorDuplicado, leerFormularioUsuario, validarUsuario } from "../lib/comun.js";
import { conManejoDeErrores, mensajes, pagina } from "../lib/plantilla.js";

export default conManejoDeErrores(async (req) => {
  let exito = "";
  let errores: string[] = [];
  let nombre = "", email = "", telefono = "";

  if (req.method === "POST") {
    ({ nombre, email, telefono } = await leerFormularioUsuario(req));
    errores = validarUsuario(nombre, email, telefono);

    if (!errores.length) {
      try {
        // Drizzle envía los datos separados del SQL (consulta parametrizada: evita inyección SQL).
        // Un teléfono vacío se guarda como NULL.
        await db.insert(usuarios).values({ nombre, email, telefono: telefono === "" ? null : telefono });

        exito = "Usuario agregado correctamente";
        nombre = email = telefono = ""; // limpia el formulario
      } catch (error) {
        if (!esErrorDuplicado(error)) throw error;
        errores.push("Ya existe un usuario registrado con ese correo.");
      }
    }
  }

  return pagina(
    "Registrar usuario | TrackWorld",
    `    <section class="seccion">
      <h2>Registrar usuario</h2>

${mensajes(exito, errores)}
      <form class="formulario tarjeta" method="POST" action="/usuarios/crear">
        <label for="nombre">Nombre</label>
        <input type="text" id="nombre" name="nombre" maxlength="100" required value="${e(nombre)}" placeholder="Nombre completo">

        <label for="email">Email</label>
        <input type="email" id="email" name="email" maxlength="100" required value="${e(email)}" placeholder="tucorreo@ejemplo.com">

        <label for="telefono">Teléfono (opcional)</label>
        <input type="tel" id="telefono" name="telefono" maxlength="15" value="${e(telefono)}" placeholder="8112345678">

        <div class="fila-botones">
          <button class="boton-primario" type="submit">Guardar</button>
          <a class="boton-secundario" href="/usuarios">Ver usuarios</a>
        </div>
      </form>
    </section>`,
  );
});

export const config: Config = {
  path: "/usuarios/crear",
  method: ["GET", "POST"],
};
