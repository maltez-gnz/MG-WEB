# MG Digital Agency — Plataforma Web

Sitio web público y panel administrativo de **MG Digital Agency** (diseño + tecnología + creatividad).

## Estructura del monorepo
MG-WEB/
├─ backend/ API REST con NestJS, Prisma y PostgreSQL
├─ frontend/ Sitio público con Angular (standalone, SCSS)
├─ docker-compose.yml
└─ README.md

text

## Stack

- **Backend:** NestJS 12, Prisma 7 (driver adapter `@prisma/adapter-pg`), PostgreSQL 16 (Docker), JWT (`@nestjs/jwt`), `bcryptjs`, `class-validator` / `class-transformer`.
- **Frontend:** Angular 22 (standalone components, SCSS), `HttpClient`, Reactive Forms.
- **Pruebas:** Jest + Supertest (e2e) en `backend/test/`.
- **Seguridad:** `JwtAuthGuard` global con decorador `@Public()`, `useSecurityHeaders()`, `@nestjs/throttler`, CORS restringido a `localhost:4200` y `127.0.0.1:4200` en desarrollo.

## Requisitos

- Node.js 24 LTS y npm 11
- Docker Desktop (para PostgreSQL) o PostgreSQL 16 local
- Git

## Puesta en marcha en local

### 1. Base de datos

Desde la raíz:

```bash
docker compose up -d
2. Backend
bash
cd backend
npm install
Crea backend/.env con:

env
DATABASE_URL="postgresql://<usuario>:<contraseña>@localhost:5432/mg_digital_db?schema=public"
JWT_SECRET="<cadena aleatoria larga>"
ADMIN_EMAIL="admin@mgdigital.local"
ADMIN_PASSWORD="<contraseña del admin>"
La contraseña en DATABASE_URL debe ir codificada si contiene caracteres especiales (! → %21, # → %23, % → %25).

Aplica migraciones, genera el cliente y crea el usuario admin:

bash
.\node_modules\.bin\prisma migrate deploy
.\node_modules\.bin\prisma generate
npm run seed
Arranca el servidor:

bash
npm run start:dev
La API queda en http://localhost:3000.

3. Frontend
bash
cd frontend
npm install
npm start
El sitio queda en http://localhost:4200. El frontend consume la API en http://localhost:3000 (configurado en src/environments/environment.ts).

Pruebas e2e
Las pruebas usan una base de datos separada (mg_digital_db_test). Configura backend/.env.test (ignorado por Git) con la misma estructura que .env, apuntando a mg_digital_db_test.

bash
cd backend
.\node_modules\.bin\dotenv run -f .env.test -- npm run test:e2e
Endpoints principales
Método	Ruta	Acceso
POST	/auth/login	Público
GET	/services, /services/:id	Público
POST/PATCH/DELETE	/services, /services/:id	Protegido (JWT)
GET	/projects, /projects/:id	Público
POST/PATCH/DELETE	/projects, /projects/:id	Protegido (JWT)
POST	/inquiries	Público
GET/PATCH/DELETE	/inquiries, /inquiries/:id	Protegido (JWT)
Las rutas protegidas requieren cabecera Authorization: Bearer <token>.

Notas técnicas
Prisma 7 con CommonJS: el generador usa moduleFormat = "cjs" e importFileExtension = "" para que funcione con ts-node y con la compilación de NestJS (tsc). No cambiar sin volver a probar prisma generate y las pruebas e2e.

PrismaExceptionFilter: traduce el error P2003 (clave foránea inexistente, por ejemplo serviceId en projects) a 400 Bad Request con mensaje claro.

Seed del admin: lee ADMIN_EMAIL y ADMIN_PASSWORD del .env y hace upsert con la contraseña hasheada (bcryptjs). La contraseña nunca se guarda en claro.

CSP: useSecurityHeaders() aplica una Content-Security-Policy estricta (default-src 'self'). Al desplegar el frontend en otro dominio habrá que revisarla.

Pendientes
Despliegue (frontend estático + backend + PostgreSQL gestionado).

Panel administrativo (login en Angular, gestión de services, projects, inquiries, posts, categories, users, roles).

Revisar la CSP en producción y las vulnerabilidades restantes del CLI de Prisma (mysql2, fast-uri).

text

Después de pegarlo y guardar, verifica con `dir README.md` que el tamaño sea de varios kilobytes y pégame la salida. Con eso confirmamos que el README está completo y pasamos a commitearlo.
