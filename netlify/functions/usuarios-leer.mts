// netlify/functions/usuarios-leer.mts  ->  SELECT (Read)   [antes: read.php]
// Lista en una tabla todos los usuarios registrados, con enlaces para editar o eliminar.
import type { Config } from "@netlify/functions";
import { asc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { usuarios } from "../../db/schema.js";
import { e, formatearFecha } from "../lib/comun.js";
import { conManejoDeErrores, pagina } from "../lib/plantilla.js";

export default conManejoDeErrores(async () => {
  const filas = await db.select().from(usuarios).orderBy(asc(usuarios.id));
  const total = filas.length;

  let contenido = `    <section class="seccion">
      <h2>Usuarios registrados</h2>

      <div class="barra-herramientas">
        <p class="contador">${total} usuario${total === 1 ? "" : "s"} en total</p>
        <a class="boton-primario" href="/usuarios/crear">+ Registrar usuario</a>
      </div>
`;

  if (total === 0) {
    contenido += `
      <div class="tarjeta vacio">
        <p>Todavía no hay usuarios registrados.</p>
        <a class="boton-primario" href="/usuarios/crear">Registrar el primero</a>
      </div>
`;
  } else {
    contenido += `
      <div class="tabla-contenedor">
        <table class="tabla">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Nombre</th>
              <th scope="col">Email</th>
              <th scope="col">Teléfono</th>
              <th scope="col">Registro</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
`;
    for (const fila of filas) {
      contenido += `            <tr>
              <td data-label="ID">${fila.id}</td>
              <td data-label="Nombre">${e(fila.nombre)}</td>
              <td data-label="Email">${e(fila.email)}</td>
              <td data-label="Teléfono">${fila.telefono ? e(fila.telefono) : "—"}</td>
              <td data-label="Registro">${e(formatearFecha(fila.fechaRegistro))}</td>
              <td class="acciones" data-label="Acciones">
                <span>
                  <a class="btn-accion" href="/usuarios/editar?id=${fila.id}">Editar</a>
                  <form class="form-en-linea" method="POST" action="/usuarios/eliminar"
                        onsubmit="return confirm('¿Seguro que quieres eliminar este usuario?');">
                    <input type="hidden" name="id" value="${fila.id}">
                    <button class="btn-accion btn-peligro" type="submit">Eliminar</button>
                  </form>
                </span>
              </td>
            </tr>
`;
    }
    contenido += `          </tbody>
        </table>
      </div>
`;
  }

  contenido += `    </section>`;
  return pagina("Usuarios | TrackWorld", contenido);
});

export const config: Config = {
  path: "/usuarios",
  method: "GET",
};
