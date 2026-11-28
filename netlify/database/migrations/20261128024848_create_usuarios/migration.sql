CREATE TABLE "usuarios" (
	"id" serial PRIMARY KEY,
	"nombre" varchar(100) NOT NULL,
	"email" varchar(100) NOT NULL,
	"telefono" varchar(15),
	"fecha_registro" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE UNIQUE INDEX "usuarios_email_unico" ON "usuarios" (lower("email"));