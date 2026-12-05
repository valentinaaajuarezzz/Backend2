# TaskFlow — Trabajo Integrador Final (Full-Stack: React + Express)

Aplicación web completa para la gestión de **Tareas** (entidad principal) y **Categorías** (entidad relacionada), desarrollada siguiendo una arquitectura en capas (`routes → controllers → services → repositories`) y patrones de diseño modular.

## Estructura del Repositorio

- [`Backend/`](./Backend/README.md) — API REST en Node.js + Express 5 + MongoDB (Mongoose) con autenticación JWT, hashing con `bcrypt`, verificación de email con `nodemailer`, Swagger UI y colección Postman.
- [`Frontend/`](./Frontend/README.md) — SPA en React + Vite con diseño responsivo (320px a 2000px), autenticación completa y CRUD de tareas y categorías.

## Inicio Rápido

1. **Backend**
   ```bash
   cd Backend
   npm install
   cp .env.example .env
   npm run dev
   ```
2. **Frontend**
   ```bash
   cd Frontend
   npm install
   cp .env.example .env
   npm run dev
   ```
