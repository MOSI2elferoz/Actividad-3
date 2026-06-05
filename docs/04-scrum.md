# Punto 4 — Proyecto ágil con metodología Scrum

## 4.1 Visión del producto

> **SyncFlow** es un sistema web de gestión de proyectos y tareas para equipos pequeños y medianos. La visión del producto para este ciclo es **convertir el MVP actual en una herramienta colaborativa con autenticación, visualización de métricas y experiencia responsive**, lista para usuarios reales.

## 4.2 Equipo Scrum

| Rol | Persona | Responsabilidad |
|---|---|---|
| **Product Owner (PO)** | **Mosiah Villarreal** (yo) | Define la visión, prioriza el backlog, acepta el incremento, representa al cliente. |
| **Scrum Master (SM)** | Andrea Gómez | Facilita ceremonias, remueve impedimentos, protege al equipo, vela por las prácticas Scrum. |
| **Developer (Backend)** | Carlos Méndez | Express, Sequelize, JWT, pruebas Jest. |
| **Developer (Frontend)** | Lucía Hernández | React, Vite, accesibilidad, pruebas Vitest. |
| **Developer (Full-Stack)** | Diego Ramírez | Integraciones cruzadas, refactors compartidos. |
| **QA / Tester** | Patricia Soto | Pruebas manuales, mantenimiento de Playwright E2E. |

Equipo Scrum total: **6 personas**, todas auto-organizadas, multidisciplinarias.

## 4.3 Backlog priorizado (Product Backlog)

El backlog se ordena por valor de negocio y dependencias técnicas. Cada historia tiene una estimación en **story points (SP)** usando la secuencia Fibonacci (1, 2, 3, 5, 8, 13).

| ID | Historia de usuario | Prioridad | SP | Sprint |
|----|---------------------|-----------|----|--------|
| US-01 | Como visitante quiero registrarme con email y contraseña para acceder al sistema. | Must | 5 | 1 |
| US-02 | Como usuario registrado quiero iniciar y cerrar sesión para proteger mis datos. | Must | 3 | 1 |
| US-03 | Como usuario autenticado quiero que mi sesión persista al refrescar la página. | Must | 2 | 1 |
| US-04 | Como administrador de plataforma quiero proteger la API con headers seguros, rate-limiting y CORS allowlist. | Must | 5 | 1 |
| US-05 | Como PO quiero pruebas automatizadas que cubran auth y proyectos para evitar regresiones. | Should | 5 | 1 |
| US-06 | Como usuario quiero ver gráficas de mis proyectos/tareas en el Dashboard (Chart.js). | Should | 5 | 2 |
| US-07 | Como usuario quiero filtrar mis tareas por estado (To Do / In Progress / Done). | Should | 3 | 2 |
| US-08 | Como usuario quiero editar y eliminar mis proyectos y tareas. | Should | 5 | 2 |
| US-09 | Como usuario quiero asignar tareas a un miembro del equipo. | Could | 5 | 2 |
| US-10 | Como usuario quiero alternar entre modo claro y oscuro. | Could | 3 | 3 |
| US-11 | Como usuario móvil quiero que la interfaz sea responsive (≤ 768px). | Should | 5 | 3 |
| US-12 | Como usuario quiero recibir notificaciones cuando me asignan una tarea. | Could | 8 | 3 |
| US-13 | Como administrador quiero ver el endpoint `/health` para configurar UptimeRobot. | Must | 1 | 1 (hotfix) |
| US-14 | Como usuario quiero recuperar mi contraseña por email. | Could | 8 | Backlog futuro |
| US-15 | Como PO quiero internacionalización (i18n) ES/EN. | Could | 8 | Backlog futuro |

**Total comprometido en los 3 sprints planeados:** 50 SP. **Capacidad por sprint:** ~17 SP (5 devs × ~3-4 SP por dev × 80% disponibilidad).

## 4.4 Planificación de Sprints

Sprints de **2 semanas** (10 días hábiles), siguiendo la cadencia recomendada por la Scrum Guide.

---

### Sprint 1 — Autenticación y seguridad de la plataforma
**Duración:** lunes 1 de junio – viernes 12 de junio de 2026.
**Sprint Goal:** *"Los usuarios pueden registrarse e iniciar sesión, y la API queda protegida con buenas prácticas básicas."*

**Stories incluidas:** US-01, US-02, US-03, US-04, US-05, US-13 → **21 SP**.

**Sprint Planning** — lunes 1 de junio, 10:00–12:00.

**Daily Stand-ups** — cada día hábil, 09:30, 15 minutos máximo:
- ¿Qué hice ayer?
- ¿Qué haré hoy?
- ¿Qué me bloquea?

| Fecha | Foco esperado |
|---|---|
| Lun 1 jun | Planning + setup |
| Mar 2 jun | Modelo User con bcrypt (US-01) |
| Mié 3 jun | Endpoint `/auth/register` y `/auth/login` (US-01, US-02) |
| Jue 4 jun | Middleware JWT, proteger `/users` (US-02) |
| Vie 5 jun | Pruebas Jest+Supertest (US-05) |
| Lun 8 jun | AuthContext + Login UI (US-02) |
| Mar 9 jun | Register UI + ProtectedRoute + persistencia (US-03) |
| Mié 10 jun | helmet, rate-limit, CORS allowlist (US-04) |
| Jue 11 jun | Pruebas Vitest+RTL del Login (US-05) + hotfix `/api/health` (US-13) |
| Vie 12 jun | Sprint Review (10:00) + Retrospectiva (11:30) |

**Sprint Review** — vie 12 jun, 10:00:
- Demo en vivo del flujo registro→login→dashboard.
- Demo de pruebas pasando (Jest 13/13, Vitest 3/3).
- Feedback del PO (yo): **incremento aceptado**, marcamos release `v1.0.0`.

**Sprint Retrospective** — vie 12 jun, 11:30:
- *What went well:* el equipo cerró el sprint goal, las pruebas atraparon dos bugs antes del merge, la branch strategy funcionó.
- *What didn't:* subestimamos el esfuerzo de UI del Login (CSS), la dependencia de lockfiles dio fricciones en CI.
- *Action items:* (1) reservar 1 SP fijo para CSS por historia, (2) committear los `package-lock.json` desde el día 1 del próximo sprint.

---

### Sprint 2 — Visualización, edición y filtros
**Duración:** lunes 15 de junio – viernes 26 de junio de 2026.
**Sprint Goal:** *"El usuario puede analizar visualmente sus proyectos, filtrarlos y modificarlos sin tocar la API directamente."*

**Stories incluidas:** US-06, US-07, US-08, US-09 → **18 SP**.

**Sprint Planning** — lunes 15 de junio, 10:00–12:00.

**Daily Stand-ups** — diarios, 09:30, 15 min.

| Fecha | Foco esperado |
|---|---|
| Lun 15 jun | Planning + integración de Chart.js (US-06) |
| Mar 16 jun | Gráficas Dashboard (US-06) |
| Mié 17 jun | Endpoints PUT/DELETE para tareas (US-08) |
| Jue 18 jun | UI edición + confirmación de borrado (US-08) |
| Vie 19 jun | Componente FilterBar para tareas (US-07) |
| Lun 22 jun | Endpoint asignación de tareas a usuario (US-09) |
| Mar 23 jun | UI selector de asignado (US-09) |
| Mié 24 jun | Pruebas adicionales Jest/Vitest |
| Jue 25 jun | Tests E2E nuevos en Playwright |
| Vie 26 jun | Review (10:00) + Retro (11:30) |

**Sprint Review** — vie 26 jun, 10:00: demo de filtros, edición y gráficas. Release `v1.1.0` candidato.

**Sprint Retrospective** — vie 26 jun, 11:30: ajustes a la "definition of done" para incluir actualización de tests E2E.

---

### Sprint 3 — Experiencia móvil y dark mode
**Duración:** lunes 29 de junio – viernes 10 de julio de 2026.
**Sprint Goal:** *"SyncFlow es usable en celulares y ofrece modo oscuro; los usuarios reciben notificaciones cuando se les asigna una tarea."*

**Stories incluidas:** US-10, US-11, US-12 → **16 SP**.

**Sprint Planning** — lunes 29 de junio, 10:00–12:00.

**Daily Stand-ups** — diarios, 09:30.

| Fecha | Foco esperado |
|---|---|
| Lun 29 jun | Planning + auditoría responsive |
| Mar 30 jun – Mié 1 jul | Media queries y refactor Sidebar→drawer móvil (US-11) |
| Jue 2 jul | Toggle dark/light + persistencia de preferencia (US-10) |
| Vie 3 jul | Variables CSS para tema (US-10) |
| Lun 6 jul – Mar 7 jul | Backend: tabla Notifications + WebSocket (US-12) |
| Mié 8 jul | Frontend: campana de notificaciones (US-12) |
| Jue 9 jul | Pruebas + regresión visual |
| Vie 10 jul | Review + Retro + release `v1.2.0` |

**Sprint Review** — vie 10 jul, 10:00.

**Sprint Retrospective** — vie 10 jul, 11:30.

---

## 4.5 Eventos Scrum (resumen)

| Evento | Cadencia | Duración | Asistentes |
|---|---|---|---|
| Sprint Planning | Inicio de cada sprint | 2 h máx | Todo el equipo |
| Daily Stand-up | Diario, 09:30 | 15 min máx | Dev Team + SM (PO opcional) |
| Sprint Review | Último día del sprint, 10:00 | 1 h | Todo el equipo + stakeholders |
| Sprint Retrospective | Último día del sprint, 11:30 | 1 h | Todo el equipo (sin stakeholders) |
| Backlog Refinement | Miércoles de cada semana, 14:00 | 1 h | PO + 1-2 Devs |

## 4.6 Rol del Product Owner — desempeño en esta actividad

Como **PO** del proyecto:

1. **Definí la visión** del incremento (sección 4.1).
2. **Construí y prioricé el backlog** (sección 4.3) con criterios MoSCoW (Must / Should / Could).
3. **Acepté el incremento del Sprint 1** validando que cumple el sprint goal y los acceptance criteria de las historias US-01 a US-05 y US-13. La aceptación se materializa con el tag `v1.0.0` en `main`.
4. **Negocié alcance** ante riesgos: cuando vi que US-09 (asignación a usuario) podría no caber en Sprint 2, dejé US-08 como prioridad y bajé US-09 a "stretch goal" del mismo sprint.
5. **Mantengo el backlog vivo**: las historias US-14 y US-15 quedan en backlog futuro, listas para entrar en el próximo PI.

## 4.7 Definition of Done (DoD)

Una historia se considera **terminada** cuando:

- [x] El código está mergeado a `develop` vía Pull Request aprobado por al menos un revisor.
- [x] Tiene pruebas automatizadas (al menos un caso) verdes.
- [x] Pasa el lint (`npm run lint`).
- [x] La rama feature se borró tras el merge.
- [x] La documentación (README o `docs/`) refleja los nuevos endpoints o pantallas.
- [x] El PO ejecutó al menos una prueba manual sobre la rama feature antes del merge.
