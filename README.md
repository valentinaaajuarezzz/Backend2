# TaskFlow — Gestor de Tareas y Categorías (Full-Stack: React + Express)

Aplicación web Full-Stack para la gestión integral de **Tareas** (entidad principal) y **Categorías** (entidad relacionada), con autenticación segura basada en hashing de contraseñas (`bcrypt`), tokens **JWT con expiración**, verificación de correo electrónico mediante **Nodemailer**, arquitectura en capas (`routes → controllers → services → repositories`) y diseño responsivo de `320px` a `2000px`.

---

## Despliegues Públicos

- **Frontend (Web):** https://backend2-neon.vercel.app
- **Backend (API):** https://taskflow-backend-hazel.vercel.app
- **Documentación Swagger (local):** `http://localhost:8080/api/docs`
- **Colección Postman:** [`Backend/docs/TASKFLOW API.postman_collection.json`](./Backend/docs/TASKFLOW%20API.postman_collection.json)

---

## Listado de Tecnologías

### Backend (`Backend/`)
- **Node.js** (ES Modules) y **Express 5**
- **MongoDB** + **Mongoose** (modelado relacional con `ref` y `populate`)
- **jsonwebtoken** (autenticación Bearer JWT con expiración configurable)
- **bcrypt** (hash de contraseñas con 12 rounds)
- **nodemailer** (envío de correos de verificación y recuperación de contraseña)
- **cors** (habilitación de Cross-Origin Resource Sharing)
- **dotenv** (gestión de variables de entorno)
- **swagger-jsdoc** + **swagger-ui-express** (documentación OpenAPI 3.1)

### Frontend (`Frontend/`)
- **React 19** + **Vite**
- **React Router** (`react-router`) con rutas públicas y privadas (`AuthMiddleware`)
- **React Icons** (`react-icons`)
- **CSS modular** con variables globales en [`Frontend/src/globals.css`](./Frontend/src/globals.css)
- **ESLint** para análisis estático de código

---

## Arquitectura del Proyecto

```text
├── Backend/
│   ├── docs/TASKFLOW API.postman_collection.json
│   ├── src/
│   │   ├── main.js               # Configuración Express, CORS, MongoDB, Swagger y routers
│   │   ├── config/               # environment.config.js, mongo.config.js, mailer.config.js
│   │   ├── routes/               # auth, users, categories, tasks
│   │   ├── controllers/          # Manejo HTTP (request / response)
│   │   ├── services/             # Lógica de negocio, validaciones, JWT y envío de mails
│   │   ├── repositories/         # Acceso a datos en MongoDB (Mongoose + populate)
│   │   ├── models/               # Esquemas User, Category, Task, RequestLog
│   │   ├── middlewares/          # authMiddleware, validationMiddleware, loggerMiddleware, errorHandlerMiddleware
│   │   └── utils/                # ServerError, bcrypt, logger-crypto, email-templates
│   ├── tests/api.test.js         # Pruebas unitarias e integración con node:test
│   ├── .env.example              # Plantilla de variables de entorno (incluye conexión a DB)
│   └── README.md
└── Frontend/
    ├── src/
    │   ├── App.jsx               # Enrutamiento completo
    │   ├── Middlewares/          # AuthMiddleware.jsx
    │   ├── services/             # apiClient, authService, categoryService, taskService
    │   ├── hooks/                # useForm, useRequest
    │   ├── Components/           # Navbar, Alert, Form (TextField, TextArea, SelectField, FormButton)
    │   └── screens/              # Auth + CRUD completo de Tareas y Categorías
    ├── .env.example
    └── README.md
```

---

## Cómo Correr el Proyecto Localmente

### 1. Clonar el repositorio
```bash
git clone https://github.com/valentinaaajuarezzz/Backend2.git
cd Backend2
```

### 2. Configurar variables de entorno (`.env` con conexión a MongoDB)

#### Backend (`Backend/.env`)
Copiar `Backend/.env.example` a `Backend/.env`:
```bash
cd Backend
cp .env.example .env
```
Editar `Backend/.env` con la conexión a tu base de datos MongoDB (local o MongoDB Atlas):
```env
PORT=8080
URL_BACKEND='http://localhost:8080'
URL_FRONTEND='http://localhost:5173'
MONGO_DB_URI='mongodb://127.0.0.1:27017'
MONGO_DB_NAME='taskflow_db'
JWT_SECRET_KEY='cambia-esta-clave-secreta-por-una-segura'
JWT_EXPIRES_IN='24h'
GMAIL_USER='tu_correo@gmail.com'
GMAIL_PASSWORD='tu_app_password_de_16_letras'
LOGGER_PRIVATE_KEY='a6f0c066-bc2b-4f8b-952d-feccbe5b2a39'
```
> Si usás MongoDB Atlas, reemplazá `MONGO_DB_URI` por tu cadena `mongodb+srv://usuario:password@cluster.mongodb.net/`. Si dejás `GMAIL_USER` con el valor de ejemplo en local, el servidor imprime el enlace de verificación en la consola.

#### Frontend (`Frontend/.env`)
```bash
cd ../Frontend
cp .env.example .env
```
Contenido de `Frontend/.env`:
```env
VITE_APP_URL_BACKEND='http://localhost:8080'
```

### 3. Instalar dependencias y ejecutar

En una terminal (Backend en `http://localhost:8080`):
```bash
cd Backend
npm install
npm run dev
```

En otra terminal (Frontend en `http://localhost:5173`):
```bash
cd Frontend
npm install
npm run dev
```

---

## Endpoints de la API

Todas las respuestas siguen el formato uniforme `{ ok, status, message, data? }`. Las rutas de `Users`, `Categories` y `Tasks` requieren header `Authorization: Bearer <token>`.

### Autenticación (`/api/auth` — Públicos)
| Método | Endpoint | Descripción |
|---|---|---|
| `POST` | `/api/auth/register` | Registra un usuario, hashea su contraseña con bcrypt y envía mail de verificación |
| `GET` | `/api/auth/verify-email?verification_token=...` | Activa la cuenta del usuario verificando el token JWT |
| `GET` | `/api/auth/verify-email/:email/resend` | Reenvía el correo de verificación |
| `POST` | `/api/auth/login` | Autentica al usuario (exige email verificado) y devuelve JWT con expiración |
| `POST` | `/api/auth/forgot-password` | Envía mail con token de restablecimiento (expira en 1h) |
| `POST` | `/api/auth/reset-password` | Actualiza la contraseña con el token recibido |

### Usuarios (`/api/users` — Protegidos con JWT)
| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/users/me` | Devuelve el perfil del usuario autenticado (sin contraseña) |

### Categorías (`/api/categories` — Entidad relacionada, protegidos con JWT)
| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/categories` | Lista todas las categorías del usuario autenticado |
| `GET` | `/api/categories/:category_id` | Detalle de una categoría y sus tareas asociadas |
| `POST` | `/api/categories` | Crea una nueva categoría |
| `PUT` | `/api/categories/:category_id` | Edita una categoría existente |
| `DELETE` | `/api/categories/:category_id` | Elimina una categoría sin tareas asociadas |

### Tareas (`/api/tasks` — Entidad principal, protegidos con JWT)
| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/tasks` | Lista tareas con categoría populada (filtros opcionales: `estado`, `prioridad`, `category_id`, `search`) |
| `GET` | `/api/tasks/:task_id` | Obtiene el detalle de una tarea |
| `POST` | `/api/tasks` | Crea una tarea asociada a una categoría (`fk_id_categoria`) |
| `PUT` | `/api/tasks/:task_id` | Actualiza una tarea |
| `DELETE` | `/api/tasks/:task_id` | Elimina una tarea |

---

## Ejemplos de Datos Mock para `POST`

### 1. Registrar usuario — `POST /api/auth/register`
```json
{
  "username": "maria_utn",
  "email": "maria.utn@ejemplo.com",
  "password": "Password123!"
}
```

### 2. Iniciar sesión — `POST /api/auth/login`
```json
{
  "email": "maria.utn@ejemplo.com",
  "password": "Password123!"
}
```

### 3. Solicitar restablecimiento de contraseña — `POST /api/auth/forgot-password`
```json
{
  "email": "maria.utn@ejemplo.com"
}
```

### 4. Restablecer contraseña — `POST /api/auth/reset-password`
```json
{
  "reset_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "password": "NuevaPassword456!"
}
```

### 5. Crear categoría — `POST /api/categories` *(requiere Bearer token)*
```json
{
  "nombre": "Facultad UTN",
  "descripcion": "Entregas, parciales y trabajo integrador",
  "color": "#481A54"
}
```

### 6. Crear tarea — `POST /api/tasks` *(requiere Bearer token)*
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

## Comandos para Probar la Aplicación

### Pruebas automatizadas del Backend (`node:test`)
Valida hashing con `bcrypt`, `authMiddleware` (expiración y formato JWT), `validationMiddleware`, `errorHandlerMiddleware` y lógica de servicios:
```bash
cd Backend
npm test
```

### Verificación de código y build de producción del Frontend
```bash
cd Frontend
npm run lint
npm run build
```

### Pruebas manuales con `curl` / Postman / Swagger
- **Postman:** importar [`Backend/docs/TASKFLOW API.postman_collection.json`](./Backend/docs/TASKFLOW%20API.postman_collection.json) y ejecutar en orden: `Register` → `Verify Email` → `Login` (guarda automáticamente `auth_token`) → `Create Category` (guarda `category_id`) → `Create Task`.
- **Swagger UI:** abrir `http://localhost:8080/api/docs` con el Backend encendido.
- **Ejemplo `curl` creando una categoría:**
  ```bash
  curl -X POST http://localhost:8080/api/categories \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer TU_JWT_TOKEN" \
    -d '{"nombre":"Trabajo","descripcion":"Pendientes laborales","color":"#1264A3"}'
  ```

---

## Documentación Detallada
- [`Backend/README.md`](./Backend/README.md)
- [`Frontend/README.md`](./Frontend/README.md)
