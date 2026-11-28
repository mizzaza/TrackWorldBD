-- database.sql (versión PostgreSQL)
-- Adaptación del database.sql original de MySQL/XAMPP.
--
-- En Netlify NO hace falta ejecutar este archivo: la tabla se crea sola en cada
-- deploy con la migración de netlify/database/migrations/ (generada a partir de
-- db/schema.ts). Este archivo queda como referencia o para crear la tabla a mano
-- en otro PostgreSQL (psql, pgAdmin, consola SQL de Neon, etc.).
--
-- Cambios respecto a MySQL:
--   * CREATE DATABASE / USE: se quitan. En PostgreSQL te conectas directamente a
--     una base de datos (Netlify ya la crea por ti), no se cambia con USE.
--   * CHARACTER SET utf8mb4: no hace falta, PostgreSQL usa UTF-8 por defecto.
--   * INT AUTO_INCREMENT  ->  SERIAL.
--   * TIMESTAMP DEFAULT CURRENT_TIMESTAMP  ->  TIMESTAMPTZ DEFAULT now()
--     (guarda la zona horaria, así la fecha se muestra bien en hora de México).
--   * email UNIQUE: la collation utf8mb4_general_ci de MySQL no distinguía
--     mayúsculas, así que "Ana@x.com" y "ana@x.com" contaban como el mismo correo.
--     PostgreSQL sí las distingue, por eso el índice único es sobre lower(email).
--   * El error de valor duplicado pasa de ser el código 1062 (MySQL) al 23505.

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    telefono VARCHAR(15),
    fecha_registro TIMESTAMPTZ DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS usuarios_email_unico ON usuarios (lower(email));
