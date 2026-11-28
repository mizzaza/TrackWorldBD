// db/index.ts
// Sustituye a la conexión mysqli de config.php. Netlify configura la conexión
// automáticamente: no hacen falta host, usuario ni contraseña en el código.
import { drizzle } from "drizzle-orm/netlify-db";
import * as schema from "./schema.js";

export const db = drizzle({ schema });
