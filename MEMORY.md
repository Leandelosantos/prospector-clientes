# MEMORY.md — Prospector de Clientes
## Memoria Persistente del Proyecto — Actualizar al final de cada sesión significativa

> **Instrucción para Claude Code:** Leer este archivo al inicio de cada sesión antes de cualquier acción.
> Al terminar trabajo significativo, actualizar "Estado actual" y "Próximos pasos".
> Agregar entrada en "Historial de sesiones" con fecha y resumen.

---

## Estado Actual del Proyecto

**Fase activa:** FASE 1 — Completada  
**Última actualización:** 04/05/2026  
**Rama activa:** `main`  
**Deploy frontend:** ❌ No deployado  
**Deploy backend:** ❌ No deployado  

### Checklist de fases

```
[x] FASE 1 — Fundación: Setup, DB, Auth, utilidades críticas
[ ] FASE 2 — Búsqueda: Google Places proxy, importación de prospectos, CRUD prospectos
[ ] FASE 3 — CRM: Pipeline, historial, generación de mensajes
[ ] FASE 4 — Dashboard, exportación, configuración, auditoría
[ ] FASE 5 — Pulido, tests, deploy producción
```

---

## Documentos de Referencia del Proyecto

| Documento | Propósito | Cuándo leerlo |
|---|---|---|
| `CLAUDE.md` | Reglas permanentes, arquitectura, convenciones | Al inicio de cada sesión |
| `MEMORY.md` | Este archivo — estado actual del proyecto | Al inicio de cada sesión |
| `SRS-prospector-clientes.md` | Especificación completa de requerimientos | Antes de implementar cualquier feature |
| `buenas-practicas-desarrollo.md` | Guía de buenas prácticas (SOLID, seguridad, UX, testing, Git) | Ante dudas de implementación o diseño |

---

## Arquitectura Decidida

### Repositorio
- Monorepo con dos carpetas: `frontend/` y `backend/`
- Un solo `package.json` por carpeta (no workspace en v1.0)

### Base de datos
- **Proveedor:** Supabase (PostgreSQL 15)
- **ORM:** Sequelize 6 con migraciones CLI
- **Decisión:** Supabase elegido sobre Neon por tener interfaz visual de DB incluida
- **Schema:** `public` (single-tenant por diseño)

### Autenticación
- Access token: en memoria (AuthContext), expiración 8h
- Refresh token: httpOnly cookie, expiración 7d
- Endpoint de refresh: `POST /api/v1/auth/refresh`
- Axios interceptor en frontend para renovar access token automáticamente ante 401

### Google Places API
- Todos los calls pasan por el backend: `GET /api/v1/search/nearby`
- El backend llama a Nearby Search → luego a Place Details por cada resultado
- La API key solo existe en `process.env.GOOGLE_PLACES_API_KEY` (backend)
- Límite: máximo 20 resultados por búsqueda

### Logging
- **Librería:** `winston`
- **Niveles:** `error`, `warn`, `info`, `debug`
- **Prohibido:** `console.log` en cualquier código commiteado
- El logger se instancia en `backend/src/utils/logger.js` y se importa donde sea necesario

### Estructura de estados del pipeline
```
nuevo (gris #9e9e9e) → contactado (azul #1976d2) → interesado (ámbar #f9a825) → cliente (verde #388e3c)
                                                                                ↘ descartado (rojo #d32f2f)
```

---

## Decisiones Técnicas Tomadas

| Fecha | Decisión | Razón |
|---|---|---|
| Mayo 2026 | Supabase en lugar de Neon | Interfaz visual de DB incluida, misma oferta de precio |
| Mayo 2026 | Context API en lugar de Redux/Zustand | Scope pequeño, v1.0 no lo justifica (YAGNI) |
| Mayo 2026 | Single-tenant por diseño | Esta app es una herramienta personal, no un SaaS |
| Mayo 2026 | Backend como proxy de Google Places | La API key nunca debe llegar al cliente |
| Mayo 2026 | httpOnly cookie para refresh token | Prevención XSS — inaccesible desde JS |
| Mayo 2026 | react-hook-form + yup | Validación de formularios con feedback en tiempo real |
| Mayo 2026 | Recharts para gráficos | Liviano, fácil integración con MUI, suficiente para v1.0 |
| Mayo 2026 | SheetJS para exportar Excel | Exportación en cliente, sin carga en el backend |
| Mayo 2026 | winston para logging | Prohibido console.log — estándar de industria para Node.js |
| Mayo 2026 | Versionado de API desde inicio (`/api/v1/`) | Buenas prácticas REST — evitar breaking changes futuros |
| 04/05/2026 | `cookie-parser` agregado como dependencia de producción | Necesario para leer refresh token en httpOnly cookie en Express |
| 04/05/2026 | Timing-safe compare en authService | Se hace `bcrypt.compare` siempre aunque el usuario no exista, para prevenir timing attacks |

---

## Dependencias del Proyecto

### Backend (`backend/package.json`) — instaladas
```json
{
  "dependencies": {
    "axios": "^1.7.2",
    "bcrypt": "^5.1.1",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "express-rate-limit": "^7.3.1",
    "express-validator": "^7.1.0",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "pg": "^8.12.0",
    "pg-hstore": "^2.3.4",
    "sequelize": "^6.37.3",
    "uuid": "^9.0.1",
    "winston": "^3.13.0"
  }
}
```

### Frontend (`frontend/package.json`) — instaladas
```json
{
  "dependencies": {
    "@emotion/react", "@emotion/styled",
    "@hookform/resolvers",
    "@mui/icons-material", "@mui/material",
    "axios", "react", "react-dom",
    "react-hook-form", "react-router-dom",
    "recharts", "xlsx", "yup"
  }
}
```

---

## Variables de Entorno Necesarias

### Backend `.env` — copiar de `.env.example` y completar
```
NODE_ENV=development
PORT=3001
DATABASE_URL=                          # Supabase connection string (con SSL)
DB_HOST=
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=
JWT_SECRET=                            # openssl rand -base64 64
JWT_EXPIRES_IN=8h
JWT_REFRESH_SECRET=                    # openssl rand -base64 64
JWT_REFRESH_EXPIRES_IN=7d
GOOGLE_PLACES_API_KEY=                 # Google Cloud Console
FRONTEND_URL=http://localhost:5173
LOG_LEVEL=debug                        # debug en dev, warn en producción
```

### Frontend `.env` — copiar de `.env.example` y completar
```
VITE_API_URL=http://localhost:3001/api
```

---

## Contexto de Negocio (no olvidar entre sesiones)

- **Dueño:** Lean, propietario de Huevos Point, Belgrano CABA
- **Sucursales:** Roosevelt 2606 y Amenabár 1534, Belgrano
- **Objetivo:** Encontrar negocios del barrio que compren cajones de huevos semanalmente
- **Unidad de venta B2B:** Cajón = 12 maples
- **Canal principal:** WhatsApp (`wa.me/5491XXXXXXXXX`)
- **Canal secundario:** Email (ingreso manual — Places API no entrega emails)
- **Teléfonos AR:** `+54 9 11 XXXX-XXXX` → WhatsApp `5491XXXXXXXX` (sin el 9 después del 54)

---

## Buenas Prácticas — Resumen Ejecutivo para Sesiones

> Referencia rápida. Ver `buenas-practicas-desarrollo.md` para detalle completo.

- **Arquitectura:** route → controller (máx 15 líneas) → service → repository. Sin saltar capas.
- **Funciones:** máx 3 parámetros, máx 20 líneas, nombre en verbo, una responsabilidad.
- **Errores:** `AppError` + `asyncWrapper` + `errorHandler` global. Nunca `catch` vacío.
- **Transacciones:** siempre que se toquen 2+ tablas en una operación.
- **N+1:** usar `include` (eager loading) en lugar de queries en loops.
- **Tests:** patrón AAA, independientes entre sí, cobertura mínima 70% en lógica crítica.
- **UX:** 4 estados en todo flujo (carga, éxito, error, vacío). Confirmación antes de acciones destructivas.
- **Accesibilidad:** contraste WCAG AA 4.5:1, aria-labels, labels en inputs.
- **Git:** Conventional Commits, PRs máx 400 líneas, nunca commitear `.env` ni credenciales.

---

## Problemas Conocidos / Deuda Técnica

| ID | Descripción | Severidad | Estado |
|---|---|---|---|
| DT-01 | `phoneNormalizer` no cubre todos los formatos de Argentina fuera de CABA (ej: Córdoba, Rosario) | Baja | Pendiente — en scope de Fase 2 |
| DT-02 | `buenas-practicas-desarrollo.md` referenciado en CLAUDE.md pero no presente en el repo | Media | Pendiente — crear o confirmar ausencia |

---

## Historial de Sesiones

### Mayo 2026 — Sesión 0: Creación de documentos base
**Logros:**
- Creado SRS completo (9 secciones, criterios de aceptación, estructura DB, fases)
- Creado CLAUDE.md v1.0 (reglas, arquitectura, seguridad, convenciones)
- Creado MEMORY.md v1.0 (estado inicial)
- Creado prompt inicial para Claude Code (8 pasos, Fase 1)

### Mayo 2026 — Sesión 0b: Integración de buenas prácticas
**Logros:**
- Integrado `buenas-practicas-desarrollo.md` (v1.0) en todos los documentos
- CLAUDE.md actualizado a v1.1
- MEMORY.md actualizado con winston, versionado API, tabla de documentos

### 04/05/2026 — Sesión 1: FASE 1 completa
**Logros:**
- Monorepo inicializado: `.gitignore`, `README.md`
- **Backend completo:**
  - `package.json` con todas las dependencias instaladas (incluyendo `cookie-parser`)
  - Estructura de capas: routes → controllers → services → repositories → middlewares → utils
  - `app.js` con helmet, cors, rate limiter global, healthcheck, errorHandler
  - Utilidades: `logger.js` (Winston), `AppError.js`, `asyncWrapper.js`, `phoneNormalizer.js`, `haversine.js`, `messageBuilder.js`
  - Middlewares: `auth.js` (JWT), `roleCheck.js`, `rateLimiter.js`, `errorHandler.js`, `validateRequest.js`
  - 6 migraciones Sequelize con índices correctos
  - 6 modelos Sequelize con asociaciones completas; `User` con `defaultScope` que excluye `password_hash`
  - Auth completa: POST /login, POST /refresh, POST /logout, GET /me
  - Seeder admin: `admin@prospector.local` / `Admin1234!`
  - Tests: 17/17 pasan — `phoneNormalizer` (10 casos) y `messageBuilder` (7 casos)
  - Bug corregido: prefijo `011` incluye `0` de troncal + código de área `11`, no se eliminaban juntos
- **Frontend completo:**
  - Vite 5 + React 19 + MUI v6 configurados
  - Estructura de carpetas: api/, components/, pages/, hooks/, context/, utils/, constants/, theme/
  - Constantes: `ROLES`, `ROUTES`, `PIPELINE_STATUS`
  - MUI theme con paleta del proyecto (primary: #1a237e, secondary: #f57c00)
  - `AuthContext` con estado, login, logout, refresh silencioso al montar
  - `axiosInstance` con interceptors JWT y refresh automático ante 401
  - Módulos API: auth, prospects, search, branches, settings
  - Hooks: `useAuth`, `useProspects`, `useSearch`
  - Componentes comunes: `AppLayout`, `PrivateRoute`, `LoadingSpinner`, `SkeletonTable`, `ConfirmDialog`
  - Páginas stub: Login (funcional), Dashboard, Prospects, Search, Settings
  - `main.jsx` con ThemeProvider, BrowserRouter, AuthProvider
  - `App.jsx` con rutas protegidas y wiring del axiosInstance con el AuthContext

**Pendiente para activar (requiere .env con credenciales reales):**
- Completar `backend/.env` con DATABASE_URL de Supabase
- Ejecutar `npm run db:migrate` y `npm run db:seed`
- Completar `frontend/.env` con VITE_API_URL
- Verificar checklist del PASO 8 del prompt

---

## Próximos Pasos Inmediatos

### Para activar la Fase 1 (requiere credenciales):
1. Copiar `backend/.env.example` → `backend/.env` y completar con:
   - `DATABASE_URL` de Supabase
   - `JWT_SECRET` y `JWT_REFRESH_SECRET` (`openssl rand -base64 64`)
2. `cd backend && npm run db:migrate`
3. `cd backend && npm run db:seed`
4. `cd frontend && cp .env.example .env`
5. Levantar backend: `cd backend && npm run dev`
6. Levantar frontend: `cd frontend && npm run dev`
7. Verificar checklist del PASO 8

### Fase 2 — Búsqueda y CRUD de Prospectos:
1. Endpoint `GET /api/v1/search/nearby` — proxy a Google Places Nearby Search + Place Details
2. Endpoint `POST /api/v1/search/import` — importar prospectos con deduplicación por `google_place_id`
3. CRUD completo de prospectos con filtros y paginación
4. CRUD de sucursales (branches)
5. Tabla de prospectos en frontend con los 4 estados de UI (skeleton, error, vacío, datos)

---

*MEMORY.md — Prospector de Clientes v2.0 | Actualizado: 04/05/2026 — Fase 1 completada*
