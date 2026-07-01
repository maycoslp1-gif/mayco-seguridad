# Mayco Automotive · Plataforma de Capacitación en Seguridad

Plataforma web para capacitar al personal de planta en temas de seguridad e
higiene. Incluye panel de administrador para subir cursos y dar seguimiento,
y una app para empleados (optimizada para celular) donde toman los cursos y
presentan un examen que se califica automáticamente.

## Qué incluye

- **Panel de administrador** (`/admin`): crear/editar cursos, agregar módulos
  de contenido (texto, video, PDF, imagen) **subiendo el archivo directamente
  o pegando una URL**, construir el examen (opción múltiple o
  verdadero/falso), asignar cursos a empleados, dar de alta empleados, y ver
  el registro completo de calificaciones.
- **App de empleado** (`/app`): ver cursos asignados, avanzar módulo por
  módulo desde el celular, presentar el examen y ver su calificación al
  instante, **descargar un certificado en PDF** al aprobar, y consultar su
  historial de exámenes (con certificados descargables en cualquier momento).
- **Calificación automática**: el sistema compara las respuestas contra la
  opción correcta guardada en cada pregunta y calcula el porcentaje; si supera
  el mínimo aprobatorio del curso (configurable, 80% por defecto), el curso
  se marca como completado y se habilita el certificado.

## Stack técnico

- **Next.js 16** (TypeScript, App Router) — frontend y backend en un solo proyecto
- **Drizzle ORM + SQLite (libSQL)** — base de datos. Migra fácilmente a un
  SQLite remoto (Turso) o a Postgres si lo prefieres más adelante.
- **NextAuth v5** — autenticación con roles (administrador / empleado)
- **Tailwind CSS** — interfaz responsiva, mobile-first

> Nota: se usó Drizzle en vez de Prisma porque Prisma requiere descargar
> binarios desde un servidor externo que no estaba disponible en el entorno
> donde se generó este proyecto. Drizzle funciona igual de bien y es 100%
> compatible con despliegues normales (Vercel, Railway, VPS, etc).

## Cómo correrlo en tu computadora (opcional, para probarlo antes de publicarlo)

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev
```

La primera vez que corras `npm run dev` o `npm run build`, el proyecto crea
la base de datos local y los usuarios de prueba automáticamente.

Abre http://localhost:3000

**Usuarios de prueba (creados automáticamente):**
- Administrador: `admin@mayco.com` / `Admin123!`
- Empleado: `empleado@mayco.com` / `Empleado123!`

## Cómo desplegarlo en producción (sin usar la terminal)

El proyecto está configurado para que **la base de datos se prepare sola**
(crea las tablas y los usuarios de prueba automáticamente) cada vez que se
despliega. Esto significa que todo lo que sigue se hace haciendo clic en
páginas web, sin escribir un solo comando.

### 1. Sube el código a GitHub (arrastrando archivos, sin Git)
1. Entra a [github.com](https://github.com) → botón verde **"New"** (nuevo repositorio).
2. Ponle un nombre, por ejemplo `mayco-seguridad`, y créalo (puede ser privado).
3. En la página del repositorio recién creado, busca el enlace que dice
   **"uploading an existing file"**.
4. Descomprime el zip que te di en tu computadora, y arrastra **todo el
   contenido de la carpeta** (no la carpeta en sí, lo de adentro) a esa página.
   - ⚠️ No subas el archivo `.env.local` si por alguna razón aparece — solo
     debe existir `.env.local.example`.
5. Dale "Commit changes" (guardar).

### 2. Crea la base de datos en Turso (desde su página web)
1. Entra a [app.turso.tech](https://app.turso.tech) con tu cuenta.
2. Busca el botón **"Create Database"**, ponle un nombre como
   `mayco-seguridad` y créala.
3. Dentro de la base de datos, busca la sección de conexión y copia la
   **URL** (empieza con `libsql://...`).
4. Busca la sección de **"Tokens"** y crea uno nuevo ("Create Token" o
   "Generate Token"). Cópialo — es una clave larga de texto, solo se muestra
   una vez.
5. Guarda en algún lugar temporal esos dos datos (URL y token), los usarás
   en el siguiente paso.

### 3. Importa el proyecto en Vercel
1. Entra a [vercel.com](https://vercel.com) → **"Add New" → "Project"**.
2. Selecciona el repositorio `mayco-seguridad` que subiste a GitHub.
3. Antes de darle "Deploy", abre la sección **"Environment Variables"** y
   agrega estas 4, una por una (nombre a la izquierda, valor a la derecha):

   | Nombre | Valor |
   |---|---|
   | `DATABASE_URL` | la URL `libsql://...` que copiaste de Turso |
   | `DATABASE_AUTH_TOKEN` | el token que copiaste de Turso |
   | `AUTH_SECRET` | cualquier texto largo y aleatorio, ej. `mayco-2026-clave-super-secreta-xyz123` |
   | `AUTH_TRUST_HOST` | `true` |

4. Dale **Deploy**. Tardará 1-2 minutos — en ese momento, automáticamente
   prepara la base de datos y crea los usuarios de prueba.

### 4. Activa la subida de archivos (Vercel Blob)
1. Ya con el proyecto desplegado, entra a su pestaña **"Storage"**.
2. Click en **"Create Database"** → elige **"Blob"** → conéctalo a tu proyecto.
3. Listo — Vercel agrega la variable necesaria automáticamente. Si lo hiciste
   después del primer deploy, ve a la pestaña "Deployments" y dale
   **"Redeploy"** una vez para que tome la nueva variable.

### ¡Ya está en línea!
Vercel te da una URL como `https://mayco-seguridad.vercel.app`. Esa es la
que compartes con tus empleados — la pueden abrir desde el navegador de su
celular, no necesitan instalar nada.

**Para entrar la primera vez:**
- Administrador: `admin@mayco.com` / `Admin123!`
- **Cambia esa contraseña de inmediato** creando tu propio usuario admin o
  pidiéndome ayuda para agregar esa pantalla, y no compartas estas
  credenciales de prueba con la planta.

> Si en algún paso algo no se ve igual a como lo describo (las páginas de
> Vercel/Turso cambian su diseño de vez en cuando), dime exactamente qué ves
> y te ayudo a encontrar el botón correcto.

## Estructura del proyecto

```
src/
  app/
    admin/          → panel de administrador
    app/             → app de empleado
    login/           → pantalla de inicio de sesión
    api/auth/        → endpoints de autenticación
  components/        → componentes de interfaz reutilizables
  db/
    schema.ts        → estructura de la base de datos
    seed.ts          → datos de ejemplo
  lib/
    auth.ts          → configuración de autenticación
    actions/         → lógica de negocio (crear cursos, calificar examen, etc.)
```

## Próximos pasos sugeridos

- Notificaciones por correo cuando se asigna un curso nuevo.
- Reportes exportables a Excel para auditorías de STPS.
- Pantalla para crear más usuarios administradores desde la interfaz.
- Recordatorios automáticos a empleados con cursos pendientes.

Si quieres que integre cualquiera de estos, dímelo y seguimos construyendo
sobre esta misma base.
