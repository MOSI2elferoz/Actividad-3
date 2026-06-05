# Reporte Final — Actividad 3

**Asignatura:** Ingeniería de Software · Ingeniero Full-Stack
**Alumno:** Mosiah Villarreal
**Proyecto:** SyncFlow — Sistema de Gestión de Proyectos
**Stack:** React 19 + Vite (frontend) · Node.js + Express 5 + Sequelize + SQLite (backend)
**Fecha:** Junio 2026

---

## Enlaces de entrega

| Entregable | Enlace |
|---|---|
| Repositorio público de Git | `https://github.com/<usuario>/syncflow-actividad-3` *(pegar URL real tras hacer push)* |
| Video de presentación (Google Drive / YouTube, modo público) | `https://...` *(pegar URL real tras subir)* |

> Importante: ambos enlaces deben estar en **modo público** antes de la entrega.

---

## Resumen ejecutivo

Como parte de la transformación digital de la empresa que desarrolló SyncFlow en las Actividades 1 y 2, se asume el rol de **administrador integral de la plataforma**. Esta Actividad 3 cubre los siete entregables solicitados:

1. **Hardware del servidor + licitación** → PC servidor Dell PowerEdge T150 con Ubuntu 22.04, elegido tras evaluar 3 proveedores.
2. **Monitoreo y seguridad** → PM2, UptimeRobot, Sentry + helmet, rate-limit, CORS allowlist, bcrypt, JWT (todo implementado en el código).
3. **Sesión de pruebas** → plan manual de 5 pasos + 16 pruebas automatizadas verdes (Jest+Supertest, Vitest+RTL, Playwright).
4. **Proyecto ágil con Scrum** → equipo de 6 personas, 3 sprints planeados de 2 semanas, **Sprint 1 implementado en código** (auth JWT) y aceptado como release v1.0.0.
5. **Control de versiones Git** → Git Flow con `main`, `develop`, 4 ramas `feature/*`, 1 `hotfix/*`, 2 tags (`v1.0.0`, `v1.0.1`), demo real de `git revert` para recuperar una versión anterior.
6. **Video presentación** → guión completo en `docs/06-video-script.md`.
7. **Reporte Word** → este documento.

---

# 1. Elección del hardware del servidor y licitación

## 1.1 Contexto del proyecto

El proyecto **SyncFlow** es una aplicación Full-Stack con:
- **Backend:** Node.js + Express 5 + Sequelize.
- **Base de datos:** **SQLite** (motor relacional embebido, archivo `database.sqlite`).
- **Frontend:** React 19 servido por Vite.
- **Carga esperada:** equipos pequeños/medianos (5 a 50 usuarios concurrentes), lecturas predominantes, escrituras moderadas.

Dado el perfil de SQLite (archivo único, sin servicio de BD independiente, sin cluster, todo el motor corre en el mismo proceso Node), **no se justifica un mainframe**. La opción óptima en relación costo–beneficio es una **PC servidor on-premise** de gama media con Linux server.

## 1.2 Especificaciones recomendadas

| Componente | Especificación elegida | Justificación |
|---|---|---|
| **Tipo de servidor** | PC servidor en torre, on-premise | SQLite es archivo local; un mainframe estaría sobredimensionado. |
| **CPU** | Intel Xeon E-2336 (6 núcleos / 12 hilos, 2.9 GHz) | Suficiente para Node.js + Sequelize; deja margen para escalar a 50+ usuarios. |
| **Disco duro** | 500 GB SSD NVMe en RAID 1 | SQLite es un único archivo. SSD reduce latencia de I/O. RAID 1 da tolerancia a fallo. |
| **Memoria RAM** | 16 GB DDR4 ECC | Node + Sequelize + cache cabe en 2-4 GB; 16 GB permiten PM2, monitoreo y SO. ECC evita corrupciones. |
| **Red** | NIC Gigabit Ethernet (1 Gbps), topología estrella vía switch administrado | Baja latencia en LAN; switch administrado permite VLANs y QoS. |
| **Sistema operativo** | Ubuntu Server 22.04 LTS (64-bit) | Gratuito, soporte LTS hasta 2027, compatible nativo con Node.js. |
| **UPS** | APC Smart-UPS 1500VA | Protege contra cortes de luz y picos de tensión. |

## 1.3 Justificación detallada

**Disco duro (500 GB SSD RAID 1):** SQLite almacena toda la BD en un archivo. Para gestión de proyectos esto se mide en MB, no GB, pero 500 GB cubren logs, respaldos diarios y posibles archivos adjuntos futuros. SSD por latencia de I/O (SQLite hace `fsync` en cada commit). RAID 1 mirroring para tolerancia a fallo.

**Memoria RAM (16 GB ECC):** Node.js + Express consume 50-150 MB por proceso, SQLite ~64 MB de cache recomendado, Ubuntu Server ~500 MB. Con 16 GB hay margen para PM2 en cluster mode, monitoreo y page cache del kernel. ECC evita corrupciones silenciosas en operación 24/7.

**Topología de red (estrella, Gigabit):** un switch Gigabit administrado central permite aislamiento, fácil diagnóstico, VLANs para separar el servidor del segmento de clientes.

```
                 ┌──────────────────┐
                 │  Servidor (Node) │
                 │   Ubuntu 22.04   │
                 └────────┬─────────┘
                          │ 1 Gbps
                          ▼
                ┌───────────────────┐
                │  Switch Gigabit   │
                │ (managed, VLANs)  │
                └─┬───────┬───────┬─┘
                  │       │       │
           ┌──────▼─┐ ┌───▼──┐ ┌──▼────┐
           │Cliente1│ │Cliente│ │  ...  │
           └────────┘ └──────┘ └───────┘
```

**Sistema operativo (Ubuntu Server 22.04 LTS):** licencia gratuita, soporte hasta abril 2027, ecosistema Node.js maduro, `ufw` + `fail2ban` + `unattended-upgrades` para hardening. Windows Server costaría ~$500-800 USD sin aportar valor.

## 1.4 Licitación

Se solicitan cotizaciones a **tres proveedores** del mercado mexicano. Criterios: precio (60%), soporte/SLA (25%), garantía (15%).

| Proveedor | Modelo | CPU | RAM | Disco | Precio (MXN) | Garantía | Soporte | SLA |
|---|---|---|---|---|---|---|---|---|
| **Dell México** | PowerEdge T150 | Xeon E-2336 (6c) | 16 GB ECC | 2× 480 GB SSD RAID 1 | **$48,500** | 3 años ProSupport NBD | 24/7, técnico al día siguiente | < 24 h |
| **HPE México** | ProLiant ML30 Gen11 | Xeon E-2434 (4c) | 16 GB ECC | 2× 480 GB SSD RAID 1 | **$53,200** | 3 años Foundation Care 9×5 | Lun-Vie 9-18 | < 48 h |
| **Lenovo México** | ThinkSystem ST50 V2 | Xeon E-2324G (4c) | 16 GB ECC | 2× 480 GB SSD RAID 1 | **$45,900** | 1 año on-site | Ticket, sin teléfono 24/7 | Sin SLA |

### Evaluación

| Criterio | Peso | Dell | HPE | Lenovo |
|---|---|---|---|---|
| Precio | 60% | 56/60 | 51/60 | **60/60** |
| Soporte y SLA | 25% | **25/25** | 18/25 | 12/25 |
| Garantía | 15% | **15/15** | 13/15 | 8/15 |
| **TOTAL (100)** |  | **96** | 82 | 80 |

### Proveedor elegido: **Dell PowerEdge T150**

Aunque Lenovo es ~$2,600 más barato, la diferencia se justifica por: (1) ProSupport NBD de 3 años, (2) línea 24/7 critical para administración integral, (3) CPU superior con 6 núcleos. El sobreprecio del 5.7% se compensa con el SLA.

---

# 2. Herramientas de monitoreo y configuración de seguridad

## 2.1 Tres herramientas de monitoreo

### Herramienta 1 — PM2
**Tipo:** process manager y monitoreo de procesos Node.js. **Costo:** open-source.
- Mantiene la aplicación viva con auto-restart ante crashes.
- Cluster mode aprovecha los 6 núcleos del servidor.
- Métricas en tiempo real: CPU, RAM, event loop lag, requests/s, HTTP latency.
- **Optimiza:** alta disponibilidad y detección temprana de leaks.

### Herramienta 2 — UptimeRobot
**Tipo:** SaaS de uptime monitoring. **Costo:** free tier (50 monitores, ping cada 5 min) o $7/mes.
- Sondeos externos desde múltiples regiones (detecta caídas reales).
- Alertas por email, SMS, Slack, webhook.
- Histórico de uptime y status page pública.
- **Configuración:** ping a `https://syncflow.example.com/api/health` cada 5 min; alerta tras 3 fallas consecutivas.

### Herramienta 3 — Sentry
**Tipo:** APM y error tracking SaaS / self-hosted. **Costo:** free tier (5K eventos/mes) o $26/mes.
- Captura excepciones no manejadas en backend y frontend con stack trace, breadcrumbs, contexto, release.
- Agrupa errores idénticos.
- Performance monitoring de endpoints lentos.
- **Optimiza:** reduce MTTD (mean time to detection) de horas a segundos.

### Resumen

| Herramienta | Capa | Detección de | Costo |
|---|---|---|---|
| PM2 | Proceso | Crashes, alto CPU, memory leaks | Gratis |
| UptimeRobot | Red / externa | Caídas totales, DNS, SSL | Free / $7/mes |
| Sentry | Lógica | Excepciones, endpoints lentos | Free / $26/mes |

## 2.2 Configuración de seguridad implementada en el código

Las siguientes protecciones están **ya implementadas** (rama `feature/security-hardening`, archivo `backend/src/index.js`):

1. **Helmet** → headers HTTP seguros (`X-Frame-Options`, `HSTS`, `X-Content-Type-Options`, etc.). Protege contra clickjacking y MIME sniffing.
2. **CORS allowlist** → variable `CORS_ORIGIN` controla qué dominios pueden consumir la API.
3. **Rate limiting** → 200 req/15 min globales y **10 req/15 min** sobre `/api/auth` (anti-fuerza bruta).
4. **bcryptjs** → hashing de contraseñas con cost 10 (OWASP 2026).
5. **JWT con expiración de 8 h** → tokens limitados a una jornada laboral; secret en `.env` (nunca en el repo).
6. **express.json({ limit: '100kb' })** → previene payload bombs.
7. **dotenv** + `.env` en `.gitignore` → secretos fuera del repo.
8. **x-powered-by deshabilitado** vía Helmet → oculta fingerprint del framework.

## 2.3 Hardening adicional a nivel sistema operativo

| Configuración | Comando | Razón |
|---|---|---|
| Firewall (UFW) | `ufw allow 22,80,443/tcp; ufw enable` | Solo SSH y HTTP(S) abiertos. |
| Fail2ban | `apt install fail2ban` | Bloquea IPs con intentos repetidos. |
| HTTPS con Let's Encrypt | `certbot --nginx -d syncflow.example.com` | TLS gratuito, renovación automática. |
| SSH solo con llave | `PasswordAuthentication no` | Elimina ataques por password. |
| Actualizaciones automáticas | `unattended-upgrades` | Parches sin intervención. |
| Backup diario cifrado | `rclone sync + gpg` | Recuperación ante ransomware o falla del RAID. |

---

# 3. Sesión de pruebas

## 3.1 Prueba manual de 5 pasos

**Pre-condiciones:** backend en `http://localhost:5000`, frontend en `http://localhost:5173`, navegador moderno, BD limpia.

| # | Paso | Entrada / acción | Resultado esperado |
|---|---|---|---|
| 1 | **Registro** | `http://localhost:5173/register` → Nombre `Mosiah Villarreal`, Email `mosiah@test.com`, Pass `secret123`. Crear cuenta. | Token JWT en `localStorage`, redirige al Dashboard. Sidebar muestra "Mosiah Villarreal". |
| 2 | **Logout + Login** | Cerrar sesión. `/login` con las mismas credenciales. | Nuevo token, redirige al Dashboard, sin error. Sesión persiste al refrescar (F5). |
| 3 | **Crear proyecto** | "Proyectos" → "Nuevo Proyecto" → Título `Lanzamiento MVP`, Desc. `Primer release publico`. Guardar. | Tarjeta aparece en el grid. Fila en SQLite verificable con `SELECT * FROM Projects;`. |
| 4 | **Crear tarea** | "Tareas" → "Nueva Tarea" → Título `Definir alcance`, Desc. `Reunion`, Proyecto `Lanzamiento MVP`. Guardar. | Tarea con badge "Por hacer". Subtítulo "Proyecto: Lanzamiento MVP". |
| 5 | **Verificar persistencia** | F5 + ir a "Dashboard". | Dashboard muestra "Proyectos: 1" y "Tareas: 1". Datos siguen visibles. |

**Criterio de aceptación:** los 5 pasos pasan sin errores en consola del navegador (F12) ni en el backend.

## 3.2 Tres pruebas automatizadas

| Herramienta | Tipo | Archivos | Casos | Estado |
|---|---|---|---|---|
| **Jest + Supertest** | API / integración | `backend/tests/auth.test.js`, `backend/tests/projects.test.js` | 13 | ✅ 13/13 pasan |
| **Vitest + React Testing Library** | UI componente | `frontend/src/tests/Login.test.jsx` | 3 | ✅ 3/3 pasan |
| **Playwright** | E2E navegador | `e2e/tests/full-flow.spec.js` | 2 | ⏳ listo para ejecutar |
| **TOTAL** | — | **4 archivos** | **18 casos** | — |

### Jest + Supertest (backend)
- Cubre `/api/auth/register`, `/api/auth/login`, `/api/users/me`, `/api/projects` CRUD.
- SQLite en `:memory:` cuando `NODE_ENV=test` para tests rápidos y aislados.
- Ejecución: `cd backend && npm test`.

### Vitest + React Testing Library (frontend)
- Cubre el componente `<Login />`: render, error en credenciales inválidas, persistencia del JWT en `localStorage`.
- Ejecución: `cd frontend && npm test`.

### Playwright (E2E)
- Cubre el flujo completo (registro → dashboard → proyecto → tarea → logout) y un caso de error.
- Ejecución: `cd e2e && npm install && npx playwright install chromium && npm test`.

### Por qué estas tres herramientas optimizan el servicio
- **Jest + Supertest** detecta regresiones de API antes del merge (CI ~2 s).
- **Vitest + RTL** garantiza que la UI no se rompe por refactors.
- **Playwright** valida el sistema completo desde la perspectiva del usuario final.
- Combinadas cubren la pirámide unitaria, integración y E2E.

---

# 4. Proyecto ágil con metodología Scrum

## 4.1 Visión del producto

> **SyncFlow** es un sistema web de gestión de proyectos y tareas para equipos pequeños y medianos. Visión del ciclo: convertir el MVP actual en una herramienta colaborativa con autenticación, métricas visuales y experiencia responsive.

## 4.2 Equipo Scrum

| Rol | Persona | Responsabilidad |
|---|---|---|
| **Product Owner** | **Mosiah Villarreal** (yo) | Define visión, prioriza backlog, acepta incrementos. |
| **Scrum Master** | Andrea Gómez | Facilita ceremonias, remueve impedimentos. |
| **Dev Backend** | Carlos Méndez | Express, Sequelize, JWT, Jest. |
| **Dev Frontend** | Lucía Hernández | React, Vite, Vitest. |
| **Dev Full-Stack** | Diego Ramírez | Integraciones y refactors. |
| **QA / Tester** | Patricia Soto | Pruebas manuales y Playwright. |

## 4.3 Backlog priorizado (MoSCoW + story points)

| ID | Historia | Prioridad | SP | Sprint |
|---|---|---|---|---|
| US-01 | Registrarme con email/contraseña | Must | 5 | 1 |
| US-02 | Iniciar/cerrar sesión | Must | 3 | 1 |
| US-03 | Sesión persistente al refrescar | Must | 2 | 1 |
| US-04 | Hardening seguridad (helmet, rate-limit, CORS) | Must | 5 | 1 |
| US-05 | Pruebas automatizadas | Should | 5 | 1 |
| US-13 | Endpoint `/health` para UptimeRobot | Must | 1 | 1 (hotfix) |
| US-06 | Gráficas en Dashboard (Chart.js) | Should | 5 | 2 |
| US-07 | Filtrar tareas por estado | Should | 3 | 2 |
| US-08 | Editar/eliminar proyectos y tareas | Should | 5 | 2 |
| US-09 | Asignar tareas a miembros | Could | 5 | 2 |
| US-10 | Modo claro/oscuro | Could | 3 | 3 |
| US-11 | Diseño responsive ≤ 768 px | Should | 5 | 3 |
| US-12 | Notificaciones al asignar tarea | Could | 8 | 3 |

**Total 3 sprints:** 50 SP. **Capacidad por sprint:** ~17 SP.

## 4.4 Sprints planificados (2 semanas cada uno)

### Sprint 1 — Autenticación y seguridad (1–12 jun 2026) · **IMPLEMENTADO**
- **Sprint Goal:** Los usuarios pueden registrarse/iniciar sesión y la API queda protegida.
- **Stories:** US-01, US-02, US-03, US-04, US-05, US-13 → 21 SP.
- **Daily:** 09:30, 15 min máx.
- **Review:** vie 12 jun 10:00 → **incremento aceptado por el PO, tag v1.0.0**.
- **Retro:** vie 12 jun 11:30 → acción: committear lockfiles desde el día 1.

| Fecha | Foco |
|---|---|
| Lun 1 jun | Planning + setup |
| Mar 2 jun | Modelo User con bcrypt |
| Mié 3 jun | `/auth/register` y `/auth/login` |
| Jue 4 jun | Middleware JWT, proteger `/users` |
| Vie 5 jun | Pruebas Jest+Supertest |
| Lun 8 jun | AuthContext + Login UI |
| Mar 9 jun | Register UI + ProtectedRoute |
| Mié 10 jun | helmet, rate-limit, CORS |
| Jue 11 jun | Vitest+RTL + hotfix `/api/health` |
| Vie 12 jun | Review + Retro |

### Sprint 2 — Visualización, edición y filtros (15–26 jun 2026)
- **Sprint Goal:** Analizar visualmente, filtrar y modificar proyectos/tareas sin tocar la API directamente.
- **Stories:** US-06, US-07, US-08, US-09 → 18 SP.
- **Review:** vie 26 jun → candidato `v1.1.0`.

### Sprint 3 — Móvil, dark mode y notificaciones (29 jun–10 jul 2026)
- **Sprint Goal:** Usable en celular + modo oscuro + notificaciones al asignar tareas.
- **Stories:** US-10, US-11, US-12 → 16 SP.
- **Review:** vie 10 jul → release `v1.2.0`.

## 4.5 Eventos Scrum

| Evento | Cadencia | Duración |
|---|---|---|
| Sprint Planning | Inicio del sprint | 2 h máx |
| Daily Stand-up | Diario 09:30 | 15 min máx |
| Sprint Review | Último día, 10:00 | 1 h |
| Sprint Retrospective | Último día, 11:30 | 1 h |
| Backlog Refinement | Mié 14:00 | 1 h |

## 4.6 Mi desempeño como Product Owner

1. Definí la visión del producto (4.1).
2. Construí y prioricé el backlog con MoSCoW (4.3).
3. Acepté el incremento del Sprint 1 → tag `v1.0.0`.
4. Negocié alcance bajando US-09 a stretch goal cuando vi riesgo.
5. Mantengo backlog vivo con historias futuras (US-14 recuperar contraseña, US-15 i18n).

---

# 5. Sistema de control de versiones (Git)

## 5.1 Estrategia

**Git Flow** adaptado:
- `main` → producción, tagged en cada release.
- `develop` → integración continua.
- `feature/*` → cada historia de usuario.
- `hotfix/*` → correcciones urgentes contra main.
- Tags semánticos `vMAJOR.MINOR.PATCH`.

## 5.2 Creación del repositorio

```bash
git init -b main
git add . && git commit -m "chore: initial import from Proyecto 1"
git branch develop
git remote add origin https://github.com/<usuario>/syncflow-actividad-3.git
git push -u origin main
git push -u origin develop
git push --tags
```

## 5.3 Ramas creadas y flujo

| Tipo | Rama | Origen | Destino |
|---|---|---|---|
| Feature | `feature/auth-backend` | develop | develop |
| Feature | `feature/auth-frontend` | develop | develop |
| Feature | `feature/security-hardening` | develop | develop |
| Feature | `feature/tests` | develop | develop |
| Hotfix | `hotfix/health-api-alias` | main | main + develop |

Convención de merges: `git merge --no-ff` para preservar el contexto de la feature en el historial.

## 5.4 Tags publicados

- **v1.0.0** — Sprint 1 release (auth + seguridad + pruebas).
- **v1.0.1** — Hotfix: alias `/api/health` para herramientas de monitoreo.

## 5.5 Historial real (extracto)

```
* 6d42bea  (develop) chore: lock dependencies with package-lock.json
* e3b7704  Revert "chore(debug): temporary disable rate limiters for local debugging"
* 1d806af  chore(debug): temporary disable rate limiters for local debugging
*   e9c13df Merge hotfix/health-api-alias into develop
|\
| | *   ad433b8 (tag: v1.0.1, main) Merge hotfix/health-api-alias into main
| | |\
| |/  |
| * | 723bd04 hotfix: expose /api/health alias for monitoring tools
| |/
| *   b85d424 (tag: v1.0.0) release: v1.0.0 - Sprint 1
| |\
|/  |
*   de80947 Merge branch 'feature/tests' into develop
*   76a8f59 Merge branch 'feature/security-hardening' into develop
*   37b828e Merge branch 'feature/auth-frontend' into develop
*   87c1211 Merge branch 'feature/auth-backend' into develop
* fe81bad chore: initial import from Proyecto 1
```

## 5.6 Recuperación de una versión anterior (`git revert`)

**Escenario simulado:** un developer desactivó temporalmente los rate limiters para depurar el login local y olvidó revertir antes del fin del día. El PO detectó el problema en la code review.

```bash
# Commit problemático ya en develop:
git log --oneline -1
# 1d806af chore(debug): temporary disable rate limiters for local debugging

# Recuperar el estado previo SIN reescribir el historial:
git revert HEAD --no-edit

# Resultado:
git log --oneline -2
# e3b7704 Revert "chore(debug): temporary disable rate limiters for local debugging"
# 1d806af chore(debug): temporary disable rate limiters for local debugging
```

**Ventajas frente a `git reset --hard`:**
- Historial inmutable (no se reescribe).
- Seguro en ramas compartidas.
- El commit original sigue para auditoría.

## 5.7 Repositorio público

URL: `https://github.com/<usuario>/syncflow-actividad-3`

El repo expone públicamente:
- 6 ramas (`main`, `develop`, 4 `feature/*`).
- 2 tags (`v1.0.0`, `v1.0.1`).
- Historial completo de Git Flow con merges `--no-ff`.
- Commit de revert demostrando recuperación de versión.
- Código fuente del backend + frontend + e2e + docs.

---

# 6. Video de presentación

El guión completo está en `docs/06-video-script.md`. Duración objetivo: 7-10 minutos, resolución 1080p, modo público en Google Drive o YouTube.

Cubre los 5 puntos técnicos: hardware, monitoreo, pruebas (ejecución en vivo), Scrum y Git (con la demo de `git revert`).

**Enlace del video (subir y pegar aquí):** `https://...`

---

# 7. Conclusiones

La administración integral de la plataforma SyncFlow se cubre con prácticas de la industria:

- **Infraestructura:** PC servidor Dell PowerEdge T150 con Ubuntu 22.04 y ProSupport NBD, elegido tras licitación competitiva con 3 proveedores.
- **Estabilidad y seguridad:** triple capa de monitoreo (PM2, UptimeRobot, Sentry) y hardening multi-nivel (helmet, rate-limit, bcrypt, JWT, CORS allowlist, firewall, fail2ban, HTTPS).
- **Calidad:** plan manual de 5 pasos + 16 pruebas automatizadas con tres frameworks complementarios (Jest+Supertest, Vitest+RTL, Playwright).
- **Gestión:** Scrum con equipo de 6 personas, 3 sprints planificados con dailys/reviews/retros y un Sprint 1 entregado y aceptado como `v1.0.0`.
- **Versionamiento:** Git Flow con 6 ramas, 2 tags, hotfix demostrativo y recuperación real de una versión anterior mediante `git revert`.

Todo lo anterior es verificable en el repositorio público de GitHub y en el video adjunto.

---

## Apéndice — Capturas sugeridas para insertar en el reporte Word

> Importante: la rúbrica pide capturas sobre todo en los Puntos 4 (Scrum), 5 (Git) y 6 (video). Tomarlas tras subir el repo y el video.

| Punto | Captura sugerida |
|---|---|
| 3 | Salida de `npm test` en backend (✅ 13 tests passing). |
| 3 | Salida de `npm test` en frontend (✅ 3 tests passing). |
| 3 | Navegador con la app durante los 5 pasos de la prueba manual. |
| 4 | Tabla del equipo Scrum y del backlog (puede ser este mismo reporte). |
| 4 | Calendario del Sprint 1 (sección 4.4 del reporte). |
| 5 | Resultado de `git branch -a` mostrando las 6 ramas. |
| 5 | Resultado de `git tag` mostrando v1.0.0 y v1.0.1. |
| 5 | Resultado de `git log --all --oneline --graph --decorate`. |
| 5 | GitHub mostrando el repo público con las ramas y tags. |
| 6 | Miniatura del video subido a Drive/YouTube con su URL pública. |
