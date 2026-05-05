# Documento de Especificación de Requerimientos de Software (SRS)
**Proyecto:** Prospector de Clientes  
**Versión:** 1.0  
**Fecha:** Mayo 2026  
**Estado:** Aprobado — listo para desarrollo  
**Propietario:** Huevos Point — Belgrano, CABA

---

## 1. Introducción

### 1.1 Propósito

Este documento describe los requerimientos funcionales y no funcionales de **Prospector de Clientes**, una aplicación web independiente diseñada para identificar negocios locales que sean compradores potenciales de cajones de huevos (12 maples/cajón) de forma recurrente semanal, gestionar el outreach comercial hacia ellos y hacer seguimiento del pipeline de conversión B2B.

### 1.2 Alcance

La aplicación permite al usuario:

- Buscar negocios potenciales en un radio configurable alrededor de sus sucursales usando Google Places API
- Visualizar y filtrar prospectos en una tabla con múltiples criterios
- Gestionar el estado de contacto de cada prospecto (mini-CRM con pipeline de 5 etapas)
- Generar mensajes personalizados de WhatsApp y Email con un click, usando plantillas editables
- Registrar el historial de interacciones por prospecto
- Visualizar métricas del pipeline de prospección en un dashboard
- Exportar la lista de prospectos a Excel/CSV

La aplicación es **completamente independiente de Huevos Point** (repo, base de datos y deploy separados). No hay integración en tiempo real entre ambas aplicaciones en v1.0.

### 1.3 Definiciones y Acrónimos

| Término | Descripción |
|---|---|
| Prospecto | Negocio identificado como comprador potencial de cajones de huevos semanales |
| Cajón | Unidad de venta B2B = 12 maples de huevos |
| Pipeline | Conjunto de prospectos organizados por etapa del proceso de venta |
| Outreach | Primera acción de contacto hacia un prospecto |
| CRM | Customer Relationship Management — gestión del seguimiento comercial |
| Places API | Google Places API — servicio de búsqueda de negocios geolocalizados |
| place_id | Identificador único de Google para cada establecimiento |
| ABM | Alta, Baja y Modificación de registros |

### 1.4 Stack Tecnológico

| Capa | Tecnología | Justificación |
|---|---|---|
| Frontend | React 19 + Vite + Material UI v6 | Mismo stack que Huevos Point — máxima velocidad de desarrollo |
| Backend | Node.js + Express.js | API REST, proxy para Google Places API |
| Base de datos | PostgreSQL vía Supabase | Hosted, gratis en tier inicial, interfaz visual incluida |
| ORM | Sequelize | Mismo ORM que Huevos Point — consistencia |
| Autenticación | JWT (access + refresh token) | Sin overhead de servicios externos |
| API externa | Google Places API (Nearby Search + Place Details) | Única fuente de datos de negocios geolocalizados |
| Deploy Frontend | Vercel | Gratis en tier inicial, integrado con GitHub |
| Deploy Backend | Vercel Serverless Functions | Mismo ecosistema |
| Tests | Vitest (frontend) + Jest (backend) | Mismo stack que Huevos Point |
| Linting | ESLint + Prettier | Consistencia de código |

---

## 2. Descripción General del Sistema

### 2.1 Perspectiva del Producto

Prospector de Clientes es una herramienta de ventas B2B para negocios que distribuyen productos a granel. El flujo central es:

```
BUSCAR → IMPORTAR → PRIORIZAR → CONTACTAR → HACER SEGUIMIENTO → CONVERTIR
```

No es un CRM genérico: está diseñado específicamente para el caso de uso de "vender cajones de huevos a negocios del barrio mediante contacto directo por WhatsApp".

### 2.2 Usuarios del Sistema

| Rol | Descripción | Restricciones |
|---|---|---|
| `admin` | Dueño del negocio. Acceso completo: búsquedas, prospectos, métricas, configuración, usuarios | Ninguna |
| `vendedor` | Empleado comercial. Gestiona prospectos y registra contactos | No accede a configuración ni usuarios |

### 2.3 Restricciones y Supuestos

- Google Places API **no devuelve emails** — el canal principal de outreach es **WhatsApp** (click-to-chat `wa.me/`)
- El email de un prospecto, si existe, se ingresa **manualmente**
- Los precios del catálogo se ingresan manualmente en Configuración (no se sincronizan con Huevos Point)
- La aplicación opera en zona horaria **America/Argentina/Buenos_Aires**
- La moneda es **ARS**
- La aplicación es **monousuario-dueño en v1.0**: no multi-tenant (cada instancia = un negocio)
- La API key de Google Places **nunca se expone en el frontend** — todas las llamadas a Places API se hacen desde el backend
- Los números de teléfono de Argentina tienen formato `+54 9 11 XXXX-XXXX` — el sistema debe normalizar a formato `wa.me/` compatible

---

## 3. Requerimientos Funcionales

---

### RF-01: Autenticación y Sesión

**RF-01.1** El sistema debe proveer pantalla de login con email y contraseña.  
**RF-01.2** La autenticación usa JWT con access token (expiración: 8 horas) y refresh token (expiración: 7 días).  
**RF-01.3** El access token se almacena en memoria (no en localStorage) y el refresh token en `httpOnly cookie`.  
**RF-01.4** Las rutas protegidas redirigen al login si no hay sesión activa.  
**RF-01.5** El sistema soporta los roles `admin` y `vendedor` con permisos diferenciados.  
**RF-01.6** El admin puede crear, editar y desactivar usuarios desde el panel de configuración.  
**RF-01.7** El sistema debe tener rate limiting en el endpoint de login (máximo 10 intentos por IP por minuto).

---

### RF-02: Configuración del Negocio

**RF-02.1** El admin puede configurar los siguientes parámetros desde la sección "Configuración":

**Sucursales de origen** (hasta 3 en v1.0):
- Nombre de la sucursal
- Dirección (texto libre)
- Coordenadas lat/lng (obtenidas via Geocoding API o ingreso manual)

**Preferencias de búsqueda**:
- Radio de búsqueda por defecto (500m a 5.000m)
- Tipos de negocio objetivo (multi-select): `restaurant`, `bakery`, `cafe`, `school`, `hotel`, `supermarket`, `convenience_store`, `meal_takeaway`, `food`, otros
- Tipos de negocio a ignorar (blacklist)

**Catálogo simplificado** (para usar en mensajes):
- Nombre del producto
- Unidad de medida (cajón, maple, unidad)
- Precio vigente en ARS

**Plantillas de mensaje** (editables con variables dinámicas):
- Plantilla WhatsApp
- Plantilla Email (asunto + cuerpo)

Variables disponibles en plantillas: `{{nombre_negocio}}`, `{{direccion_prospecto}}`, `{{nombre_sucursal}}`, `{{producto}}`, `{{precio_cajon}}`, `{{precio_maple}}`, `{{link_catalogo}}`

**RF-02.2** La configuración persiste en la base de datos (tabla `settings`).  
**RF-02.3** Los cambios en la configuración quedan registrados en el log de auditoría.

---

### RF-03: Búsqueda de Prospectos (Google Places API)

**RF-03.1** El usuario accede al módulo "Búsqueda" y configura los parámetros:
- Sucursal de origen (dropdown con las sucursales configuradas)
- Radio de búsqueda (slider: 500m, 1km, 1.5km, 2km, 3km, 5km)
- Tipo/s de negocio (multi-select con opciones predefinidas + campo libre)

**RF-03.2** El backend realiza una llamada a `Nearby Search` de Google Places API y luego llama a `Place Details` para cada resultado para obtener el detalle completo.

**RF-03.3** Los datos recuperados por prospecto son:

| Campo | Fuente |
|---|---|
| `google_place_id` | Places API — identificador único |
| `name` | Places API |
| `address` | Places API — formatted_address |
| `lat`, `lng` | Places API — geometry.location |
| `phone` | Places API — formatted_phone_number |
| `website` | Places API — website |
| `google_rating` | Places API — rating |
| `google_types` | Places API — types[] |
| `business_hours` | Places API — opening_hours.weekday_text[] |
| `distance_meters` | Calculado en backend (Haversine desde sucursal) |

**RF-03.4** Los resultados se muestran en una lista previa con checkbox por ítem. El usuario puede:
- Seleccionar individualmente cuáles importar
- "Seleccionar todos"
- Ver cuáles ya existen en la base (marcados como "Ya importado" — no duplicables)

**RF-03.5** Al confirmar, el sistema crea los registros en `prospects` con estado `nuevo`.

**RF-03.6** Duplicados se detectan por `google_place_id` — si ya existe, se ignora silenciosamente.

**RF-03.7** La API key de Google Places reside únicamente en variables de entorno del backend. El frontend nunca la ve.

---

### RF-04: Gestión de Prospectos (Pipeline CRM)

**RF-04.1** Estructura del registro `Prospect`:

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | UUID | PK |
| `google_place_id` | string | Unique, de Google Places |
| `name` | string | Nombre del negocio |
| `address` | string | Dirección formateada |
| `lat`, `lng` | decimal | Coordenadas |
| `phone` | string | Teléfono (normalizado) |
| `email` | string | Ingreso manual, opcional |
| `website` | string | URL |
| `google_rating` | decimal | Rating de Google (0-5) |
| `google_types` | string[] | Tipos de Google |
| `business_hours` | text | Horarios |
| `distance_meters` | integer | Distancia a sucursal origen |
| `origin_branch_id` | FK | Sucursal desde la que se buscó |
| `status` | enum | Estado del pipeline |
| `assigned_to` | FK → User | Usuario responsable |
| `tags` | string[] | Etiquetas libres |
| `notes` | text | Notas libres |
| `last_contact_at` | timestamp | Fecha último contacto |
| `next_followup_at` | timestamp | Próximo seguimiento (opcional) |
| `is_active` | boolean | Eliminación lógica |
| `created_at`, `updated_at` | timestamp | Auditoría |

**RF-04.2** Estados del pipeline:

| Estado | Color | Descripción |
|---|---|---|
| `nuevo` | Gris | Recién importado, sin contactar |
| `contactado` | Azul | Se envió mensaje, esperando respuesta |
| `interesado` | Amarillo | Mostró interés, en negociación |
| `cliente` | Verde | Concretó compra — cliente activo |
| `descartado` | Rojo | No interesado o no apto |

**RF-04.3** El usuario puede cambiar el estado desde la tabla (dropdown inline) o desde la vista detalle.

**RF-04.4** Filtros disponibles en la tabla de prospectos:
- Por estado (multi-select)
- Por tipo de negocio
- Por sucursal de origen
- Por usuario asignado
- Por tag
- Por rango de fecha de último contacto
- Por rango de distancia
- Por texto (nombre o dirección)

**RF-04.5** Ordenamiento disponible: nombre, estado, distancia, rating, fecha de último contacto, fecha de creación.

**RF-04.6** El admin puede editar todos los campos de un prospecto desde el panel de detalle.

**RF-04.7** Eliminación lógica: el campo `is_active = false` oculta el registro de la vista por defecto. El admin puede ver y restaurar prospectos inactivos.

**RF-04.8** La tabla muestra paginación de 25 registros por página con selector de cantidad.

---

### RF-05: Historial de Interacciones

**RF-05.1** Cada prospecto tiene un historial de interacciones ordenado cronológicamente (más reciente primero).

**RF-05.2** Cada interacción registra:
- Tipo: `whatsapp`, `email`, `llamada`, `visita`, `nota`
- Descripción libre
- Usuario que registró
- Fecha y hora
- Estado resultante (el estado al que cambió el prospecto luego de la interacción, si cambió)

**RF-05.3** El usuario puede agregar, editar y eliminar interacciones desde el panel de detalle del prospecto.

**RF-05.4** Cambios de estado del pipeline generan automáticamente una entrada en el historial con tipo `nota` indicando el cambio (ej: "Estado cambiado de 'nuevo' a 'contactado' por [usuario]").

---

### RF-06: Generación de Mensajes de Contacto

**RF-06.1** Desde la vista de cualquier prospecto (tabla o detalle), el usuario puede abrir el modal de "Enviar mensaje".

**RF-06.2** El modal muestra:
- Canal a usar: WhatsApp / Email
- Vista previa del mensaje generado a partir de la plantilla configurada
- Campo para editar el mensaje antes de enviarlo (edición libre)

**RF-06.3** Para **WhatsApp**: el botón "Abrir WhatsApp" genera el link `https://wa.me/{telefono_normalizado}?text={mensaje_encodificado}` y lo abre en nueva pestaña. El sistema normaliza el número al formato internacional `+54911XXXXXXXX`.

**RF-06.4** Para **Email**: el botón "Abrir cliente de correo" genera un link `mailto:{email}?subject={asunto}&body={cuerpo}` y lo abre en el cliente de email del sistema.

**RF-06.5** Al usar el modal y confirmar el envío, el sistema registra automáticamente una interacción de tipo `whatsapp` o `email` en el historial del prospecto y cambia el estado a `contactado` si estaba en `nuevo`.

**RF-06.6** El mensaje tiene un botón "Copiar al portapapeles" para pegar manualmente donde sea necesario.

---

### RF-07: Dashboard de Métricas

**RF-07.1** El dashboard muestra las siguientes métricas en tarjetas visuales:

**Resumen del pipeline:**
- Total de prospectos activos
- Distribución por estado (gráfico de torta o barras horizontales)
- Tasa de conversión (cliente / total prospectos)

**Actividad reciente:**
- Prospectos contactados en los últimos 7 días
- Prospectos con seguimiento pendiente hoy y esta semana
- Últimas 5 interacciones registradas

**Geográfico:**
- Prospectos por sucursal de origen

**RF-07.2** El dashboard es la pantalla de inicio al loguearse.

---

### RF-08: Exportación

**RF-08.1** El usuario puede exportar la lista de prospectos filtrada a formato **Excel (.xlsx)** y **CSV**.

**RF-08.2** La exportación incluye todos los campos visibles en la tabla más: notas, historial resumido, fecha de último contacto.

**RF-08.3** El nombre del archivo exportado incluye la fecha: `prospectos_YYYY-MM-DD.xlsx`.

---

### RF-09: Log de Auditoría

**RF-09.1** El sistema registra en una tabla `audit_logs`:
- Usuario que realizó la acción
- Tipo de acción (CREATE, UPDATE, DELETE, STATUS_CHANGE, LOGIN, EXPORT)
- Entidad afectada y su ID
- Valores anteriores y nuevos (JSON diff para updates)
- Timestamp

**RF-09.2** El admin puede ver el log de auditoría con filtros por fecha, usuario y tipo de acción.

---

## 4. Requerimientos No Funcionales

### RF-NF-01: Seguridad

- Todas las rutas de API están protegidas por JWT salvo `/auth/login` y `/health`
- Las variables de entorno sensibles (Google API key, JWT secret, Supabase URL/key) nunca se exponen en el frontend ni se commitean al repo
- El backend actúa como proxy para Google Places API — la API key nunca llega al cliente
- Parámetros binding (Sequelize) en todas las queries — protección contra SQL injection
- Rate limiting en login: 10 intentos / IP / minuto (express-rate-limit)
- Headers de seguridad HTTP con Helmet.js
- CORS configurado para solo aceptar el origen del frontend en producción
- Contraseñas hasheadas con bcrypt (salt rounds: 12)
- Validación y sanitización de inputs en backend con express-validator

### RF-NF-02: Rendimiento

- La respuesta de búsqueda de Google Places debe mostrarse en menos de 5 segundos para radios hasta 2km
- La tabla de prospectos debe cargar en menos de 2 segundos para hasta 500 registros
- Paginación obligatoria en todos los listados — no se cargan todos los registros de una sola vez

### RF-NF-03: Usabilidad

- Responsive: funcional en desktop y tablet (mobile es secundario en v1.0)
- Idioma: español exclusivamente
- Los estados del pipeline se identifican por color consistente en toda la app
- Feedback visual en cada acción (snackbars de éxito/error, loading states)
- Confirmación antes de acciones destructivas (eliminar prospecto, descartar prospecto)

### RF-NF-04: Disponibilidad y Deploy

- Frontend: Vercel (deploy automático desde rama `main`)
- Backend: Vercel Serverless Functions
- Base de datos: Supabase (PostgreSQL managed)
- Variables de entorno: Vercel Environment Variables (nunca en `.env` commiteado)
- El archivo `.env` está en `.gitignore`

### RF-NF-05: Calidad de Código

- Arquitectura en capas (routes → controllers → services → repositories)
- Separación estricta de responsabilidades (no hay lógica de negocio en los controllers)
- Principios SOLID y DRY aplicados
- Tests unitarios para servicios críticos (autenticación, normalización de teléfonos, generación de mensajes)
- Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`)
- No se commitea código con `console.log` de debug

---

## 5. Estructura de la Base de Datos

### Tablas

```sql
-- Usuarios del sistema
users (
  id UUID PK,
  email VARCHAR UNIQUE NOT NULL,
  password_hash VARCHAR NOT NULL,
  name VARCHAR NOT NULL,
  role ENUM('admin', 'vendedor') DEFAULT 'vendedor',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

-- Sucursales de origen para búsqueda
branches (
  id UUID PK,
  name VARCHAR NOT NULL,
  address VARCHAR NOT NULL,
  lat DECIMAL(10,8),
  lng DECIMAL(11,8),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

-- Prospectos importados de Google Places
prospects (
  id UUID PK,
  google_place_id VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  address VARCHAR,
  lat DECIMAL(10,8),
  lng DECIMAL(11,8),
  phone VARCHAR,
  email VARCHAR,
  website VARCHAR,
  google_rating DECIMAL(2,1),
  google_types TEXT[],
  business_hours TEXT,
  distance_meters INTEGER,
  origin_branch_id UUID FK → branches,
  status ENUM('nuevo','contactado','interesado','cliente','descartado') DEFAULT 'nuevo',
  assigned_to UUID FK → users,
  tags TEXT[],
  notes TEXT,
  last_contact_at TIMESTAMP,
  next_followup_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

-- Historial de interacciones por prospecto
interactions (
  id UUID PK,
  prospect_id UUID FK → prospects,
  user_id UUID FK → users,
  type ENUM('whatsapp','email','llamada','visita','nota'),
  description TEXT,
  status_before ENUM(...),
  status_after ENUM(...),
  created_at TIMESTAMP
)

-- Configuración del sistema
settings (
  id UUID PK,
  key VARCHAR UNIQUE NOT NULL,
  value JSONB NOT NULL,
  updated_by UUID FK → users,
  updated_at TIMESTAMP
)

-- Log de auditoría
audit_logs (
  id UUID PK,
  user_id UUID FK → users,
  action VARCHAR NOT NULL,
  entity VARCHAR NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMP
)
```

---

## 6. Arquitectura del Proyecto

### Estructura de directorios

```
prospector-clientes/
├── frontend/                    # React + Vite
│   ├── src/
│   │   ├── api/                 # Llamadas a la API (axios instances)
│   │   ├── components/          # Componentes reutilizables
│   │   │   ├── common/          # Button, Modal, Table, Chip, etc.
│   │   │   └── prospects/       # ProspectCard, StatusChip, MessageModal, etc.
│   │   ├── pages/               # Vistas principales (Dashboard, Prospectos, Búsqueda, Config)
│   │   ├── hooks/               # Custom hooks (useProspects, useAuth, useSearch)
│   │   ├── context/             # AuthContext
│   │   ├── utils/               # Helpers (formatPhone, formatDate, buildWhatsAppLink)
│   │   ├── theme/               # MUI theme personalizado
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js
│
├── backend/                     # Node.js + Express
│   ├── src/
│   │   ├── config/              # database.js, env validation
│   │   ├── models/              # Sequelize models
│   │   ├── migrations/          # Sequelize migrations
│   │   ├── routes/              # Express routers
│   │   ├── controllers/         # Request/Response handlers
│   │   ├── services/            # Lógica de negocio
│   │   ├── repositories/        # Queries a DB (Sequelize)
│   │   ├── middlewares/         # auth, roleCheck, rateLimiter, errorHandler
│   │   ├── utils/               # phoneNormalizer, messageBuilder, haversine
│   │   └── app.js
│   ├── tests/
│   └── package.json
│
├── CLAUDE.md                    # Instrucciones para Claude Code
├── MEMORY.md                    # Estado del proyecto para persistencia de contexto
└── README.md
```

---

## 7. Fases de Desarrollo

### Fase 1 — Fundación (Semanas 1-2)
- [ ] Setup del repo, estructura de carpetas, variables de entorno
- [ ] Configuración de Supabase (PostgreSQL) + Sequelize
- [ ] Migraciones: todas las tablas
- [ ] Autenticación JWT completa (login, refresh, logout, middleware)
- [ ] CRUD básico de usuarios (solo admin)
- [ ] CRUD de sucursales (branches)

### Fase 2 — Núcleo: Búsqueda y Prospectos (Semanas 3-4)
- [ ] Proxy backend → Google Places Nearby Search
- [ ] Proxy backend → Google Places Details
- [ ] Cálculo de distancia (Haversine)
- [ ] Normalización de teléfonos argentinos
- [ ] Importación de prospectos con detección de duplicados
- [ ] CRUD completo de prospectos
- [ ] Filtros y ordenamiento en tabla

### Fase 3 — CRM y Mensajería (Semana 5)
- [ ] Historial de interacciones
- [ ] Cambios de estado del pipeline con registro automático
- [ ] Generación de links WhatsApp
- [ ] Generación de links mailto
- [ ] Modal de mensajes con preview y edición
- [ ] Gestión de plantillas de mensaje

### Fase 4 — Dashboard, Exportación y Configuración (Semana 6)
- [ ] Dashboard con métricas del pipeline
- [ ] Exportación a Excel y CSV
- [ ] Panel de configuración completo (sucursales, catálogo, plantillas)
- [ ] Log de auditoría + vista admin
- [ ] Seguimientos pendientes (alertas de next_followup_at)

### Fase 5 — Pulido y Deploy (Semana 7)
- [ ] Tests unitarios para servicios críticos
- [ ] Manejo de errores global (errorHandler middleware)
- [ ] Loading states y feedback visual completo
- [ ] Deploy en Vercel (frontend + backend)
- [ ] Configuración de variables de entorno en producción
- [ ] README completo

---

## 8. Variables de Entorno

### Backend (`.env`)
```
NODE_ENV=development
PORT=3001

# Supabase / PostgreSQL
DATABASE_URL=postgresql://...@...supabase.co:5432/postgres
DB_HOST=...
DB_PORT=5432
DB_NAME=postgres
DB_USER=...
DB_PASSWORD=...

# JWT
JWT_SECRET=...
JWT_EXPIRES_IN=8h
JWT_REFRESH_SECRET=...
JWT_REFRESH_EXPIRES_IN=7d

# Google Places API
GOOGLE_PLACES_API_KEY=...

# CORS
FRONTEND_URL=http://localhost:5173
```

### Frontend (`.env`)
```
VITE_API_URL=http://localhost:3001/api
```

---

## 9. Criterios de Aceptación

| # | Criterio |
|---|---|
| CA-01 | Un admin puede hacer login, buscar negocios en un radio, importarlos y contactarlos por WhatsApp en menos de 5 minutos |
| CA-02 | La API key de Google nunca aparece en el código frontend ni en los requests del navegador |
| CA-03 | No se pueden crear prospectos duplicados (mismo `google_place_id`) |
| CA-04 | El número de teléfono genera un link `wa.me/` válido para números argentinos con formato +54 |
| CA-05 | Cambiar el estado de un prospecto registra automáticamente una entrada en el historial |
| CA-06 | El admin puede exportar todos los prospectos a Excel y el archivo se descarga correctamente |
| CA-07 | Las contraseñas se almacenan como hash (bcrypt) — nunca en texto plano |
| CA-08 | Un usuario con rol `vendedor` no puede acceder a la sección de Configuración |
| CA-09 | El dashboard muestra correctamente la distribución por estado y la tasa de conversión |
| CA-10 | La aplicación funciona correctamente en Chrome y Firefox desktop |

---

*Fin del documento — SRS Prospector de Clientes v1.0*
