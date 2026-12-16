# Documentación del Backend — TaskFlow API

API REST construida con Node.js, Express 5 y MongoDB (Mongoose) siguiendo una arquitectura en capas (`routes → controllers → services → repositories`).

- **URL de producción (API):** https://taskflow-backend-hazel.vercel.app
- **Swagger UI (local):** `http://localhost:8080/api/docs`
- **Colección Postman:** [`docs/TASKFLOW API.postman_collection.json`](./docs/TASKFLOW%20API.postman_collection.json)

---

## 1. Alcance y Stack Tecnológico

- **Autenticación y seguridad**
  - Registro de usuarios con hash de contraseña usando `bcrypt`.
  - Verificación de correo electrónico con `nodemailer` y token JWT de activación (expira en 7 días).
  - Reenvío de correo de verificación y flujo de restablecimiento de contraseña (`forgot-password` / `reset-password` con JWT de 1 hora).
  - Inicio de sesión con JWT Bearer (`jsonwebtoken`) con expiración configurable (`JWT_EXPIRES_IN`, por defecto `24h`).
- **Gestión de entidades (CRUD completo)**
  - **Categorías** (`/api/categories`): entidad relacionada perteneciente al usuario autenticado.
  - **Tareas** (`/api/tasks`): entidad principal vinculada a una categoría (`fk_id_categoria` con `ref` + `populate`) y al usuario (`fk_id_usuario`), con filtros por estado, prioridad, categoría y búsqueda por título.

| Componente | Tecnología |
|---|---|
| Runtime | Node.js (ES Modules, `type: module`) |
| Framework HTTP | Express 5 |
| Base de datos | MongoDB (Mongoose) |
| Autenticación | JWT (`jsonwebtoken`, tokens con expiración) |
| Encriptación | `bcrypt` (12 rounds) |
| Emails | `nodemailer` |
| Documentación API | Swagger UI (`/api/docs`) + Postman Collection |
| Variables de entorno | `dotenv` |
| Deploy | Vercel (`vercel.json`) / Render / Railway |

---

## 2. Arquitectura en Capas

```text
src/
├── main.js                  → Punto de entrada, middlewares globales y montaje de routers
├── config/                  → Variables de entorno, conexión MongoDB y transporte Nodemailer
├── routes/                  → Definición de endpoints y aplicación de middlewares
├── controllers/             → Capa HTTP: lee request, delega en services y arma response
├── services/                → Lógica de negocio, validaciones de reglas, tokens y emails
├── repositories/            → Acceso a datos (queries Mongoose y populate)
├── models/                  → Esquemas Mongoose: User, Category, Task, RequestLog
├── middlewares/             → authMiddleware, validationMiddleware, loggerMiddleware, errorHandlerMiddleware
├── dto/                     → UserDTO (proyección segura sin contraseña)
├── docs/                    → Configuración OpenAPI 3.1 (Swagger)
└── utils/                   → ServerError, bcrypt, logger-crypto (AES-256-GCM), templates de email
```

---

## 3. Middlewares

### Globales (`src/main.js`)
1. `cors()` — Habilita Cross-Origin Resource Sharing.
2. `express.json()` — Parsea cuerpos JSON.
3. Conexión MongoDB — Verifica conexión activa; si falla responde `503`.
4. `loggerMiddleware` — Registra métricas de cada consulta en `RequestLog` (excluye cuerpos y query strings de `/api/auth`).
5. `errorHandlerMiddleware` — Manejo centralizado de errores (`ServerError`, `CastError`, `ValidationError`, código `11000` y `500`).

### Por ruta
- `authMiddleware`: Exige `Authorization: Bearer <token>`, valida firma y expiración del JWT e inyecta `request.user`.
- `validateObjectIdParam(param)`: Valida que el parámetro de ruta sea un `ObjectId` válido de MongoDB (`400` si es inválido).
- `validateBody(rules)`: Valida campos requeridos, tipos, longitudes, formatos (email, color hex, fecha, ObjectId) y valores `enum` (`400` si falla).

---

## 4. Documentación de Endpoints

Formato uniforme de respuesta:
- Éxito: `{ "ok": true, "status": <código>, "message": "...", "data": { ... } }`
- Error: `{ "ok": false, "status": <código>, "message": "..." }`

### 4.1 `/api/auth` (Públicos)

| Método | Ruta | Descripción | Body / Query / Params |
|---|---|---|---|
| `POST` | `/api/auth/register` | Registra usuario, hashea password y envía mail de verificación | Body: `{ username, email, password }` |
| `GET` | `/api/auth/verify-email` | Verifica la cuenta con el token del correo | Query: `?verification_token=...` |
| `GET` | `/api/auth/verify-email/:email/resend` | Reenvía el correo de verificación | Param: `email` |
| `POST` | `/api/auth/login` | Valida credenciales, exige email verificado y devuelve JWT | Body: `{ email, password }` |
| `POST` | `/api/auth/forgot-password` | Envía mail con link de restablecimiento (1h) | Body: `{ email }` |
| `POST` | `/api/auth/reset-password` | Cambia la contraseña usando el token de reseteo | Body: `{ reset_token, password }` |

### 4.2 `/api/users` (Protegidos con JWT)

| Método | Ruta | Descripción | Headers |
|---|---|---|---|
| `GET` | `/api/users/me` | Devuelve el perfil del usuario autenticado (`UserDTO`) | `Authorization: Bearer <token>` |

### 4.3 `/api/categories` (Protegidos con JWT)

| Método | Ruta | Descripción | Body / Params |
|---|---|---|---|
| `GET` | `/api/categories` | Lista todas las categorías del usuario con conteo de tareas | — |
| `GET` | `/api/categories/:category_id` | Obtiene una categoría y sus tareas asociadas | Param: `category_id` |
| `POST` | `/api/categories` | Crea una categoría | Body: `{ nombre, descripcion?, color? }` |
| `PUT` | `/api/categories/:category_id` | Actualiza una categoría existente | Param: `category_id`, Body: `{ nombre, descripcion?, color? }` |
| `DELETE` | `/api/categories/:category_id` | Elimina una categoría (si no tiene tareas asociadas) | Param: `category_id` |

### 4.4 `/api/tasks` (Protegidos con JWT)

| Método | Ruta | Descripción | Body / Query / Params |
|---|---|---|---|
| `GET` | `/api/tasks` | Lista tareas del usuario con categoría populada | Query opcional: `estado`, `prioridad`, `category_id`, `search` |
| `GET` | `/api/tasks/:task_id` | Obtiene el detalle de una tarea con categoría populada | Param: `task_id` |
| `POST` | `/api/tasks` | Crea una tarea asociada a una categoría del usuario | Body: `{ titulo, descripcion?, estado?, prioridad?, fecha_limite?, fk_id_categoria }` |
| `PUT` | `/api/tasks/:task_id` | Actualiza una tarea | Param: `task_id`, Body: campos a actualizar |
| `DELETE` | `/api/tasks/:task_id` | Elimina una tarea | Param: `task_id` |

---

## 5. Ejemplos de Datos Mock para `POST`

### `POST /api/auth/register`
```json
{
  "username": "maria_utn",
  "email": "maria.utn@ejemplo.com",
  "password": "Password123!"
}
```

### `POST /api/auth/login`
```json
{
  "email": "maria.utn@ejemplo.com",
  "password": "Password123!"
}
```

### `POST /api/auth/forgot-password`
```json
{
  "email": "maria.utn@ejemplo.com"
}
```

### `POST /api/auth/reset-password`
```json
{
  "reset_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "password": "NuevaPassword456!"
}
```

### `POST /api/categories` *(Header `Authorization: Bearer <token>`)*
```json
{
  "nombre": "Facultad UTN",
  "descripcion": "Entregas, parciales y trabajo integrador",
  "color": "#481A54"
}
```

### `POST /api/tasks` *(Header `Authorization: Bearer <token>`)*
```json
{
  "titulo": "Entregar Trabajo Integrador Final",
  "descripcion": "Subir repositorio a GitHub y validar despliegues en Vercel",
  "estado": "en_progreso",
  "prioridad": "alta",
  "fecha_limite": "2026-12-20",
  "fk_id_categoria": "675f1a2b3c4d5e6f7a8b9c0d"
}
```

---

## 6. Variables de Entorno (`.env` con Conexión a DB)

Copiar `.env.example` a `.env` y completar con tu cadena de conexión a MongoDB (local o MongoDB Atlas):

```env
PORT=8080
URL_BACKEND='http://localhost:8080'
URL_FRONTEND='http://localhost:5173'
MONGO_DB_URI='mongodb://127.0.0.1:27017'
MONGO_DB_NAME='taskflow_db'
JWT_SECRET_KEY='tu_clave_secreta_segura'
JWT_EXPIRES_IN='24h'
GMAIL_USER='tu_correo@gmail.com'
GMAIL_PASSWORD='tu_app_password'
LOGGER_PRIVATE_KEY='clave_para_logs'
```

---

## 7. Instalación, Ejecución y Comandos de Prueba

```bash
cd Backend
npm install
cp .env.example .env
npm run dev      # Servidor de desarrollo en http://localhost:8080
npm start        # Servidor en modo producción
npm test         # Suite de pruebas unitarias e integración (node:test)
```

Documentación interactiva Swagger disponible en `http://localhost:8080/api/docs`.

---

## 8. Despliegue

El proyecto incluye `vercel.json` configurado para desplegar en Vercel (`@vercel/node`) apuntando a `src/main.js`. También puede desplegarse en Render o Railway ejecutando `npm start`.
