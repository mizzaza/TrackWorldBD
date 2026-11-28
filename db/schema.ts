// db/schema.ts
// Tabla "usuarios" adaptada de MySQL (database.sql original) a PostgreSQL.
import { sql } from "drizzle-orm";
import { pgTable, serial, varchar, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const usuarios = pgTable(
  "usuarios",
  {
    // MySQL: INT AUTO_INCREMENT PRIMARY KEY  ->  PostgreSQL: SERIAL PRIMARY KEY
    id: serial().primaryKey(),
    nombre: varchar({ length: 100 }).notNull(),
    email: varchar({ length: 100 }).notNull(),
    telefono: varchar({ length: 15 }),
    // MySQL: TIMESTAMP DEFAULT CURRENT_TIMESTAMP  ->  PostgreSQL: TIMESTAMPTZ DEFAULT now()
    fechaRegistro: timestamp("fecha_registro", { withTimezone: true }).defaultNow(),
  },
  (t) => [
    // En MySQL (collation utf8mb4_general_ci) el UNIQUE del email no distinguía
    // mayúsculas/minúsculas. En PostgreSQL sí, así que el índice único se hace
    // sobre lower(email) para conservar el mismo comportamiento.
    uniqueIndex("usuarios_email_unico").on(sql`lower(${t.email})`),
  ],
);

export type Usuario = typeof usuarios.$inferSelect;
