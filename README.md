# Prospector de Clientes

Herramienta B2B para identificar negocios cercanos como compradores potenciales de cajones de huevos, gestionar el outreach comercial y hacer seguimiento del pipeline de conversión.

**Propietario:** Huevos Point — Belgrano, CABA, Argentina

---

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite 5 + Material UI v6 |
| Backend | Node.js 20 + Express 4 + Sequelize 6 |
| Base de datos | PostgreSQL 15 vía Supabase |
| Autenticación | JWT (access token en memoria + refresh token httpOnly cookie) |
| Deploy | Vercel (frontend + backend serverless) |

---

## Setup

### Requisitos previos

- Node.js 20+
- Cuenta en Supabase (proyecto PostgreSQL)
- Google Cloud Console: API key con Places API habilitada

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Completar .env con las variables reales
npm run db:migrate
npm run db:seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Completar .env con VITE_API_URL
npm run dev
```

---

## Variables de entorno

### Backend (`backend/.env`)

```
NODE_ENV=development
PORT=3001
DATABASE_URL=           # Supabase connection string
DB_HOST=
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=
JWT_SECRET=             # openssl rand -base64 64
JWT_EXPIRES_IN=8h
JWT_REFRESH_SECRET=     # openssl rand -base64 64
JWT_REFRESH_EXPIRES_IN=7d
GOOGLE_PLACES_API_KEY=  # Google Cloud Console
FRONTEND_URL=http://localhost:5173
LOG_LEVEL=debug
```

### Frontend (`frontend/.env`)

```
VITE_API_URL=http://localhost:3001/api
```

---

## Estructura

```
prospector-clientes/
├── frontend/    # React + Vite
├── backend/     # Node.js + Express
├── CLAUDE.md    # Reglas del proyecto para Claude Code
├── MEMORY.md    # Estado actual del proyecto
└── SRS-prospector-clientes.md
```

---

## Credenciales por defecto (desarrollo)

- Email: `admin@prospector.local`
- Contraseña: `Admin1234!`

**Cambiar en producción.**
