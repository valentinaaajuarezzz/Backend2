# Documentación del Frontend — TaskFlow Web

Aplicación web desarrollada en React + Vite con diseño responsivo (320px a 2000px) integrada totalmente con la API REST de TaskFlow.

- **URL de producción (Web):** https://backend2-neon.vercel.app
- **API conectada:** https://taskflow-backend-hazel.vercel.app

---

## 1. Stack Tecnológico

- **React 19** + **Vite**
- **React Router** (`react-router`) para enrutamiento SPA y rutas protegidas
- **React Icons** (`react-icons`)
- CSS modular y variables globales (`src/globals.css`) sin dependencias pesadas

---

## 2. Pantallas Implementadas

### Autenticación (Públicas)
- `/login`: Inicio de sesión y almacenamiento del JWT en `localStorage`.
- `/register`: Registro de usuario con envío de correo de verificación.
- `/verify-email`: Activación de cuenta leyendo `verification_token` desde la URL.
- `/resend-email-verification`: Reenvío del correo de verificación.
- `/forgot-password`: Solicitud de enlace para restablecer contraseña.
- `/reset-password`: Formulario de nueva contraseña usando `reset_token`.

### Entidad Principal — Tareas (Protegidas por `AuthMiddleware`)
- `/`, `/home`, `/tasks`: Listado de tareas con resumen de estados, buscador por título y filtros por categoría, estado y prioridad, además de eliminación con confirmación inline.
- `/tasks/new`: Formulario de creación de tarea asociado a una categoría.
- `/tasks/:task_id`: Vista de detalle completo con categoría populada, cambio rápido de estado, edición y eliminación.
- `/tasks/:task_id/edit`: Formulario de edición de tarea.

### Entidad Relacionada — Categorías (Protegidas por `AuthMiddleware`)
- `/categories`: Listado de categorías con color identificador, descripción, contador de tareas y borrado.
- `/categories/new`: Creación de categoría.
- `/categories/:category_id`: Detalle de categoría con sus tareas asociadas y acceso directo a crear tareas en esa categoría.
- `/categories/:category_id/edit`: Edición de categoría.

---

## 3. Estructura del Proyecto

```
src/
├── main.jsx                 → Punto de entrada y BrowserRouter
├── App.jsx                  → Definición de rutas públicas y protegidas
├── globals.css              → Paleta de colores, tipografía y estilos base responsivos
├── Layouts/                 → AppLayout con Navbar
├── Middlewares/             → AuthMiddleware (protección de rutas privadas)
├── hooks/                   → useForm, useRequest
├── services/                → apiClient, authService, categoryService, taskService
├── Components/              → Alert, BrandLogo, Navbar, Form (TextField, TextArea, SelectField, FormButton)
└── screens/                 → Pantallas de Auth, Tasks y Categories
```

---

## 4. Variables de Entorno

Crear `.env` a partir de `.env.example`:

```env
VITE_APP_URL_BACKEND='http://localhost:8080'
```

---

## 5. Instalación y Comandos

```bash
cd Frontend
npm install
npm run dev       # Servidor de desarrollo (http://localhost:5173)
npm run build     # Build de producción en dist/
npm run lint      # Verificación con ESLint
```

---

## 6. Despliegue

Incluye `vercel.json` con rewrite SPA para desplegar directamente en Vercel configurando la variable de entorno `VITE_APP_URL_BACKEND` apuntando a la URL pública del backend.
