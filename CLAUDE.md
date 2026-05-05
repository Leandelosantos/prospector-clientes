# CLAUDE.md — Prospector de Clientes

> Este archivo es leído automáticamente por Claude Code al inicio de cada sesión.
> Contiene las reglas, patrones y contexto permanente del proyecto.
> **No modificar sin decisión explícita del equipo.**

---

## Identidad del Proyecto

**Nombre:** Prospector de Clientes  
**Propósito:** Herramienta B2B para identificar negocios cercanos como compradores potenciales de cajones de huevos (12 maples/cajón), gestionar el outreach comercial y hacer seguimiento del pipeline de conversión.  
**Dueño:** Huevos Point — Belgrano, CABA, Argentina  
**Relación con Huevos Point:** Proyecto **completamente independiente** — repo, DB y deploy separados. No hay integración en tiempo real con Huevos Point en v1.0.  
**Stack:** Node.js + Express + Sequelize + PostgreSQL (Supabase) + React 19 + Vite + Material UI v6  
**Deploy:** Vercel (frontend + backend serverless)  
**Idioma del sistema:** Español exclusivamente  
**Moneda:** ARS (pesos argentinos)  
**Zona horaria:** America/Argentina/Buenos_Aires  

> **Referencia de buenas prácticas:** Este proyecto sigue `buenas-practicas-desarrollo.md` (v1.0, 03/03/2026).
> Ante cualquier decisión de código no cubierta explícitamente por este CLAUDE.md, esa guía es la autoridad.

---

## Stack Completo y Versiones

### Backend
- **Runtime:** Node.js 20+
- **Framework:** Express.js 4.x
- **ORM:** Sequelize 6.x (con `sequelize-cli` para migraciones)
- **Base de datos:** PostgreSQL 15 vía Supabase
- **Autenticación:** JWT (`jsonwebtoken`) — access token (8h) + refresh token (7d en httpOnly cookie)
- **Seguridad:** `helmet`, `express-rate-limit`, `express-validator`, `bcrypt` (salt rounds: 12), `cors`
- **Logging:** `winston` — niveles: `error`, `warn`, `info`, `debug`. **Nunca `console.log`.**
- **Tests:** Jest + Supertest — cobertura mínima 70% en lógica crítica
- **Linting:** ESLint + Prettier

### Frontend
- **Framework:** React 19
- **Build tool:** Vite 5
- **UI Library:** Material UI v6 (`@mui/material`, `@mui/icons-material`)
- **HTTP client:** Axios con interceptors JWT — instancia centralizada en `/api/axiosInstance.js`
- **Estado global:** Context API + useReducer (no Redux en v1.0)
- **Formularios:** react-hook-form + yup — validación en frontend (UX) **y** en backend (seguridad)
- **Tablas:** MUI DataGrid o tabla custom con MUI Table
- **Gráficos:** Recharts (para dashboard)
- **Exportación:** SheetJS (xlsx)
- **Tests:** Vitest + Testing Library — cobertura mínima 70% en hooks críticos

### Herramientas
- **Convenciones de commits:** Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`)
- **Formato de código:** Prettier integrado con ESLint

---

## Arquitectura Obligatoria

### Estructura de capas (backend) — SIEMPRE respetar este orden:

```
Request → Route → Middleware → Controller → Service → Repository → DB
```

Las capas superiores dependen de las inferiores. **Nunca al revés.**

| Capa | Responsabilidad | Límite |
|---|---|---|
| **Routes** | Define path, método HTTP y middlewares. Nada más. | — |
| **Controllers** | Lee `req`, llama al service, devuelve `res`. Sin lógica de negocio. | Máx. 15 líneas por método |
| **Services** | Lógica de negocio. No conoce `req`/`res`. Testeable de forma aislada. | — |
| **Repositories** | Todas las queries a la DB via Sequelize. Los services nunca llaman a `Model.findAll()` directamente. | — |
| **Middlewares** | auth, roleCheck, rateLimiter, errorHandler, requestLogger. Funciones encadenadas y reutilizables. | — |

**Regla de oro:** Si la lógica de negocio está en un controller o una route, es un error de arquitectura.

### Estructura de capas (frontend):

```
Page → Hook → API module → Backend
```

| Capa | Responsabilidad |
|---|---|
| **Pages** (`/pages`) | Componentes de ruta. Orquestan layout y hooks. Sin llamadas HTTP. Máx. 150 líneas — si supera, dividir. |
| **Hooks** (`/hooks`) | Toda la lógica de estado y llamadas a API. El componente solo renderiza. |
| **API modules** (`/api`) | Funciones Axios. Un archivo por dominio: `prospects.api.js`, `auth.api.js`, etc. |
| **Components** (`/components`) | UI reutilizable sin estado de negocio. Máx. 150 líneas — si supera, dividir. |
| **constants/** | Roles, rutas, valores fijos del dominio. Sin repetición en el código. |

---

## Principios de Código — Obligatorios

Derivados de `buenas-practicas-desarrollo.md`. Se aplican en **cada línea de código**.

### SOLID
- **S** — Una función/clase hace una sola cosa. Más de 20 líneas es señal de exceso de responsabilidad.
- **O** — Extender comportamiento sin modificar código existente.
- **L** — Una subclase reemplaza a su padre sin romper el sistema.
- **I** — Interfaces pequeñas y específicas.
- **D** — Depender de abstracciones. Inyectar dependencias, no instanciarlas internamente.

### DRY / KISS / YAGNI / Fail Fast
- **DRY** — Cada pieza de lógica existe en un único lugar. Copiar y pegar exige refactorizar.
- **KISS** — La solución más simple que funciona. Si no se entiende en 30 segundos, es demasiado compleja.
- **YAGNI** — No implementar funcionalidad que no se necesita hoy.
- **Fail Fast** — Validar entradas lo antes posible. Errores explícitos ante condiciones inválidas.

### Código limpio
- Nombres descriptivos e intencionales. **Prohibido:** `data`, `res2`, `temp`, `x`, `flag`.
- Funciones: máximo **3 parámetros**. Si se necesitan más, usar un objeto.
- Nombres de funciones en forma de verbo: `calculateDistance()`, `fetchProspectById()`, `normalizePhone()`.
- Comentar el **por qué**, nunca el qué. Código comentado se elimina antes del commit.
- Sin números mágicos — usar constantes nombradas:

```js
// ❌
if (attempts > 10) { ... }

// ✅
const MAX_LOGIN_ATTEMPTS = 10;
if (attempts > MAX_LOGIN_ATTEMPTS) { ... }
```

---

## Reglas de Seguridad — INNEGOCIABLES

1. **La Google Places API key NUNCA va en el frontend.** Si aparece `VITE_GOOGLE_...`, es un bug crítico.

2. **Variables de entorno:**
   - Backend: `.env` (en `.gitignore`) + `.env.example` sin valores reales
   - Frontend: solo `VITE_API_URL` — nada sensible
   - Producción: Vercel Environment Variables
   - **Nunca** valores hardcodeados en el código

3. **Autenticación:**
   - Access token: en memoria (React Context), **NO en `localStorage`** — previene XSS
   - Refresh token: `httpOnly cookie` — inaccesible desde JS
   - Middleware `authenticateJWT` en **todas** las rutas excepto `/auth/login` y `/health`
   - Verificar rol y permisos en cada endpoint del backend, no solo en el frontend

4. **Rate limiting:** `express-rate-limit` en `/auth/login` — máx. 10 req/IP/min

5. **Helmet.js** habilitado globalmente en el backend

6. **CORS:** Solo el origen del frontend. En producción: dominio real. En dev: `localhost:5173`.

7. **Sequelize:** Nunca interpolación de strings en queries — siempre parámetros binding.

8. **bcrypt:** Salt rounds **12**. Nunca contraseñas en texto plano en DB, logs ni respuestas:
   ```js
   // ✅ Siempre excluir password_hash de las respuestas
   User.findByPk(id, { attributes: { exclude: ['password_hash'] } });
   ```

9. **express-validator:** Validación y sanitización de **todos** los inputs — tipos, rangos y longitudes.

10. **Sin `console.log` commiteado.** Usar `logger.info`, `logger.error`, etc. (winston).

11. **Auditoría:** Toda acción crítica registrada en `audit_logs` con usuario, acción, timestamp e IP. No modificable desde la app.

12. **Stack traces:** Nunca expuestos al cliente en producción. El `errorHandler` los suprime.

---

## Patrones de Implementación

### Transacciones SQL — obligatorio en operaciones multi-tabla

```javascript
const t = await sequelize.transaction();
try {
  await Prospect.create(data, { transaction: t });
  await AuditLog.create(logData, { transaction: t });
  await t.commit();
} catch (error) {
  await t.rollback();
  throw error;
}
```

### Manejo de errores (backend)

```javascript
// utils/AppError.js — clase de error customizada
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

// utils/asyncWrapper.js — elimina try/catch repetitivo en controllers
const asyncWrapper = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Nunca catch vacío — siempre loguear
// ❌ catch(e) {}
// ✅ catch(error) { logger.error('Descripción del contexto', { error }); throw error; }
```

### Evitar problema N+1

```javascript
// ❌ Query dentro de loop
const prospects = await Prospect.findAll();
for (const p of prospects) {
  p.branch = await Branch.findByPk(p.origin_branch_id);
}

// ✅ Eager loading — un solo query
const prospects = await Prospect.findAll({
  include: [{ model: Branch, as: 'originBranch' }]
});
```

### Inyección de dependencias en services

```javascript
// ✅ El service recibe sus dependencias — facilita testing
class ProspectService {
  constructor(prospectRepository, auditRepository, logger) {
    this.prospectRepo = prospectRepository;
    this.auditRepo = auditRepository;
    this.logger = logger;
  }
}
```

### Frontend — hooks y componentes

```javascript
// ✅ Limpiar suscripciones en useEffect
useEffect(() => {
  const subscription = someObservable.subscribe(handler);
  return () => subscription.unsubscribe(); // cleanup
}, [dependency]);

// ✅ useMemo para valores derivables — no useState
const filteredProspects = useMemo(
  () => prospects.filter(p => p.status === activeFilter),
  [prospects, activeFilter]
);
```

---

## Convenciones de Código

### Nomenclatura
- **Archivos backend:** `camelCase.js` — ej: `prospectService.js`, `authController.js`
- **Archivos frontend:** `PascalCase.jsx` para componentes, `camelCase.js` para utils y hooks
- **Variables y funciones:** `camelCase`
- **Constantes:** `UPPER_SNAKE_CASE`
- **Modelos Sequelize:** PascalCase singular — `Prospect`, `User`, `Branch`
- **Tablas DB:** `snake_case` plural — `prospects`, `users`, `branches`, `audit_logs`
- **Endpoints API:** kebab-case plural — `/api/v1/prospects`, `/api/v1/audit-logs`

### Respuestas de API — estructura consistente siempre

```javascript
// Éxito
{ success: true, data: { ... } }                         // 200
{ success: true, data: { ... }, message: 'Creado' }      // 201

// Error
{ success: false, error: 'Mensaje descriptivo' }          // 400/401/403/404/500
// En producción: nunca incluir stack trace
```

### Async/Await
- Siempre `async/await` — nunca callbacks ni `.then()` chains en código nuevo
- `asyncWrapper` en controllers, `try/catch` en services y repositories

---

## UX/UI — Estándares Obligatorios

### 4 estados — obligatorios en todo flujo

Todo flujo debe manejar estos estados sin excepción:

| Estado | Implementación |
|---|---|
| **Carga** | Skeleton screen para listas/tablas; Spinner para acciones puntuales |
| **Éxito** | Snackbar MUI verde con mensaje descriptivo |
| **Error** | Snackbar MUI rojo — nunca "Error desconocido", siempre texto claro |
| **Vacío** | Ilustración o texto + acción sugerida (ej: "No hay prospectos. Iniciar búsqueda →") |

### Prevención de errores
- `ConfirmDialog` antes de acciones destructivas (eliminar, descartar prospecto)
- Botón submit deshabilitado durante procesamiento — previene doble envío
- Acciones no disponibles deshabilitadas según el rol del usuario

### Formularios
- `label` siempre visible — **no reemplazar con `placeholder`**
- Error de validación debajo del campo específico que lo generó
- `mode: 'onChange'` en react-hook-form para validación en tiempo real
- Botón primario al final, `fullWidth` en mobile

### Diseño visual
- Espaciado basado en múltiplos de **8px** usando `theme.spacing()`
- Contraste mínimo **4.5:1** (WCAG AA) en todos los textos
- El color **nunca** es el único indicador de estado — siempre acompañar con icono o texto
- Transiciones entre **150ms y 300ms**
- Botones con estados `hover`, `active` y `disabled` siempre definidos
- Máximo 2 familias tipográficas — usar la escala del theme MUI

### Paleta de colores del proyecto

```
Primary:    #1a237e  (azul oscuro)
Secondary:  #f57c00  (naranja Huevos Point)
Background: #f5f5f5

Pipeline — colores consistentes en toda la app:
  nuevo       → gris   #9e9e9e
  contactado  → azul   #1976d2
  interesado  → ámbar  #f9a825
  cliente     → verde  #388e3c
  descartado  → rojo   #d32f2f
```

### Accesibilidad
- Navegación por teclado funcional
- `aria-label` en todos los íconos sin texto visible
- `alt` en todas las imágenes
- `label` asociado a cada `input` — no solo `placeholder`

### Responsividad
- Desktop y tablet son prioridad en v1.0. Mobile es secundario pero no puede romper.
- Tablas en mobile: scroll horizontal o colapsar en cards
- Modales en mobile: `fullScreen` prop en MUI Dialog
- Elementos táctiles: mínimo 44×44px

---

## Base de Datos — Estándares

- Normalización hasta 3FN. Toda tabla: `id` (UUID PK), `created_at`, `updated_at`.
- Eliminación lógica: `is_active` — nunca borrar registros con valor histórico.
- Índices en columnas de `WHERE`, `JOIN` y `ORDER BY` frecuentes. Sin sobre-indexar.
- Todo cambio de esquema: migración versionada con `sequelize-cli`. **Nunca modificar producción manualmente.**
- Paginación obligatoria en todos los listados.

---

## Testing — Pirámide

```
         /\
        /E2E\       ← Pocos. Flujos completos (v2.0)
       /------\
      /Integr. \    ← Medios. API + DB juntas
     /----------\
    / Unitarios  \  ← Muchos. Lógica aislada — PRIORIDAD v1.0
   /______________\
```

- **Patrón AAA:** Arrange → Act → Assert en todos los tests
- Tests **independientes** entre sí — sin estado compartido entre casos
- Cobertura mínima **70%** en: services, utils, middlewares de auth
- Prioridad v1.0: `phoneNormalizer`, `messageBuilder`, `haversine`, `authService`, `prospectService`

---

## Dominio del Negocio — Contexto Clave

### La idea central
Huevos Point vende huevos al por mayor. La unidad de venta B2B es el **cajón = 12 maples**. El objetivo es conseguir clientes que compren 1+ cajones por semana de forma recurrente (restaurantes, panaderías, hoteles, kioscos, colegios, cafeterías en Belgrano y alrededores).

### Pipeline de prospección
```
nuevo → contactado → interesado → cliente
                               ↘ descartado
```

### Teléfonos argentinos
Formato: `+54 9 11 XXXX-XXXX` (celulares CABA/GBA).  
Para WhatsApp: `https://wa.me/5491XXXXXXXX` (sin el 9 intermedio, sin guiones ni espacios).  
Función: `normalizeArgentinePhone(phone)` en `backend/src/utils/phoneNormalizer.js`.

### Google Places API — Tipos relevantes
`restaurant`, `bakery`, `cafe`, `school`, `hotel`, `supermarket`, `convenience_store`, `meal_takeaway`, `bar`, `food`, `lodging`, `university`

### Sucursales de origen
- Roosevelt 2606, Belgrano, CABA
- Amenabár 1534, Belgrano, CABA

---

## Reglas de Git y Commits

- **Ramas:** `main` (prod) / `develop` / `feat/nombre` / `fix/nombre` / `hotfix/nombre`
- **Conventional Commits obligatorio:**
  - `feat: agregar búsqueda por radio en Google Places`
  - `fix: corregir normalización de teléfonos con prefijo 0`
  - `refactor: extraer lógica de mensajes a messageBuilder service`
  - `docs: actualizar MEMORY.md con avance Fase 2`
  - `test: agregar tests para phoneNormalizer`
  - `chore: actualizar dependencias`
- Un commit = un cambio lógico atómico. PRs de máximo 400 líneas.
- No commitear: `.env`, `node_modules`, build artifacts, `console.log`, credenciales.

---

## Lo que NO hacer — Antipatrones Prohibidos

**Arquitectura:**
- ❌ Lógica de negocio en controllers o routes
- ❌ Queries Sequelize directas en controllers o services (van en repositories)
- ❌ Llamadas HTTP directas desde componentes React (van en hooks o api modules)
- ❌ `useState` para valores derivables — usar `useMemo`
- ❌ Prop drilling de más de 2 niveles — usar Context

**Seguridad:**
- ❌ Google Places API key en el frontend o variables del frontend
- ❌ Variables de entorno hardcodeadas en el código
- ❌ Tokens JWT en `localStorage`
- ❌ Contraseñas en texto plano en DB, logs o respuestas
- ❌ Inputs sin validar en el backend
- ❌ Stack traces expuestos al cliente en producción
- ❌ `catch(e) {}` vacío sin loguear

**Código:**
- ❌ `console.log` commiteado — usar winston
- ❌ Nombres genéricos: `data`, `temp`, `x`, `flag`, `res2`
- ❌ Números mágicos sin constante nombrada
- ❌ Funciones con más de 3 parámetros sin objeto
- ❌ Código comentado que no se va a usar — eliminar antes del commit
- ❌ YAGNI: no construir lo que no se necesita hoy

**Scope v1.0:**
- ❌ Multi-tenancy (esta app es single-tenant por diseño)
- ❌ Sincronización automática con Huevos Point
- ❌ Redux o Zustand (Context API es suficiente)

---

## Checklist de Calidad — Antes de Cada Commit

**Código:**
- ☐ Sin lógica duplicada
- ☐ Funciones con una sola responsabilidad
- ☐ Sin números mágicos — constantes nombradas
- ☐ Errores manejados en todos los flujos
- ☐ Sin `console.log`
- ☐ Credenciales en `.env`

**Seguridad:**
- ☐ Inputs validados y sanitizados en backend
- ☐ Rutas con autenticación y autorización de rol
- ☐ Sin datos sensibles en respuestas de API
- ☐ Operaciones multi-tabla con transacciones SQL
- ☐ Passwords hasheadas con bcrypt

**Frontend/UX:**
- ☐ Funciona en desktop y tablet
- ☐ 4 estados implementados: carga, éxito, error, vacío
- ☐ Validación en tiempo real en formularios
- ☐ Confirmación antes de acciones destructivas
- ☐ Contraste WCAG AA (4.5:1)

**General:**
- ☐ Tests críticos escritos y pasando
- ☐ MEMORY.md actualizado con cambios significativos
- ☐ Sin archivos sensibles en el repo

---

## Referencia Rápida de Archivos Clave

| Archivo | Propósito |
|---|---|
| `CLAUDE.md` | Este archivo — reglas permanentes del proyecto |
| `MEMORY.md` | Estado actual, decisiones tomadas, próximos pasos |
| `SRS-prospector-clientes.md` | Especificación completa de requerimientos |
| `buenas-practicas-desarrollo.md` | Guía de buenas prácticas — autoridad ante dudas de código |
| `backend/src/app.js` | Entry point del backend |
| `backend/src/config/database.js` | Conexión a Supabase via Sequelize |
| `backend/src/middlewares/auth.js` | Middleware JWT |
| `backend/src/utils/AppError.js` | Clase de error customizada |
| `backend/src/utils/asyncWrapper.js` | Wrapper para handlers async |
| `backend/src/utils/logger.js` | Instancia Winston configurada |
| `backend/src/utils/phoneNormalizer.js` | Normalización de teléfonos argentinos |
| `backend/src/utils/messageBuilder.js` | Generación de mensajes desde plantillas |
| `frontend/src/context/AuthContext.jsx` | Estado global de autenticación |
| `frontend/src/api/axiosInstance.js` | Instancia Axios con interceptors JWT |
| `frontend/src/theme/theme.js` | MUI theme con paleta del proyecto |
| `frontend/src/constants/` | Roles, rutas, estados del pipeline, valores fijos |

---

## Proceso de Trabajo con Claude Code

1. **Al inicio de cada sesión:** Leer `MEMORY.md` para conocer el estado actual
2. **Al terminar trabajo significativo:** Actualizar `MEMORY.md` con los avances
3. **Antes de implementar cualquier feature:** Verificar que está especificado en el SRS
4. **Ante dudas de implementación:** Consultar `buenas-practicas-desarrollo.md`
5. **Ante ambigüedades de negocio:** Preguntar antes de asumir
6. **Al agregar dependencias:** Documentar en `MEMORY.md` la decisión y la razón
7. **Tests:** Cobertura mínima 70% en services y utils críticos

---

*CLAUDE.md — Prospector de Clientes v1.1 | Mayo 2026 | Actualizado con buenas-practicas-desarrollo.md v1.0*
