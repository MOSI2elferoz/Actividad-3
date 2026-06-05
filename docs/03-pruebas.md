# Punto 3 — Sesión de pruebas

## 3.1 Prueba manual en 5 pasos

### Objetivo
Verificar que las funciones básicas de SyncFlow (registro, autenticación, creación de proyecto, creación de tarea, persistencia) responden correctamente desde la interfaz gráfica.

### Pre-condiciones
- Backend corriendo en `http://localhost:5000` (`cd backend && npm install && node src/index.js`).
- Frontend corriendo en `http://localhost:5173` (`cd frontend && npm install && npm run dev`).
- Navegador moderno (Chrome, Edge o Firefox).
- Base de datos `backend/database.sqlite` recreada (borrar si existe para empezar limpio).

### Pasos de la prueba

| # | Paso | Entrada / acción | Resultado esperado |
|---|---|---|---|
| **1** | **Registro de usuario nuevo** | Abrir `http://localhost:5173/register`. Capturar Nombre: `Mosiah Villarreal`, Email: `mosiah@test.com`, Contraseña: `secret123`. Clic en "Crear cuenta". | Se crea el usuario, se almacena un JWT en `localStorage` (clave `syncflow_auth`), se redirige al Dashboard. La sidebar muestra "Mosiah Villarreal" abajo. |
| **2** | **Cerrar sesión y volver a entrar (login)** | Clic en "Cerrar sesión". En `/login` capturar `mosiah@test.com` / `secret123`. Clic en "Iniciar sesión". | Se vuelve a recibir token JWT, se redirige al Dashboard, no aparece error. Al refrescar la página la sesión persiste (gracias a `localStorage`). |
| **3** | **Crear un proyecto** | Navegar a "Proyectos". Clic en "Nuevo Proyecto". Capturar Título: `Lanzamiento MVP`, Descripción: `Primer release publico`. Clic en "Guardar". | El modal se cierra. El proyecto aparece como tarjeta en el grid. En el backend se crea una fila en la tabla `Projects` (verificable con `sqlite3 backend/database.sqlite "SELECT * FROM Projects;"`). |
| **4** | **Crear una tarea asociada al proyecto** | Navegar a "Tareas". Clic en "Nueva Tarea". Capturar Título: `Definir alcance`, Descripción: `Reunion con stakeholders`, Proyecto: seleccionar `Lanzamiento MVP`. Clic en "Guardar". | El modal se cierra. La tarea aparece con la etiqueta "Por hacer" (badge amarillo). Debajo se muestra "Proyecto: Lanzamiento MVP". |
| **5** | **Verificar persistencia y dashboard** | Refrescar la página (F5). Navegar a "Dashboard". | El Dashboard muestra "Proyectos Activos: 1" y "Total de Tareas: 1". El proyecto y la tarea siguen visibles en sus respectivas páginas. |

### Criterio de aceptación
La prueba es **exitosa** si los cinco pasos producen el resultado esperado sin errores en la consola del navegador (F12) ni en la consola del backend (excepto los logs informativos de `morgan`).

### Registro de la ejecución (a llenar al ejecutar)

| Paso | Resultado | Observación |
|---|---|---|
| 1 | ☐ Pasa  ☐ Falla | |
| 2 | ☐ Pasa  ☐ Falla | |
| 3 | ☐ Pasa  ☐ Falla | |
| 4 | ☐ Pasa  ☐ Falla | |
| 5 | ☐ Pasa  ☐ Falla | |

---

## 3.2 Pruebas automatizadas (3 herramientas)

Se implementaron **tres frameworks** de prueba automatizada que cubren los niveles unitario/integración (backend), unitario/componente (frontend) y E2E (extremo a extremo).

### 3.2.1 Jest + Supertest — Pruebas de API (backend)

**Herramientas:**
- **Jest** v29: framework de pruebas con runner, asserts y mocking integrado. Es estándar de facto en Node.js.
- **Supertest** v7: cliente HTTP que ataca la app Express en memoria (sin levantar un puerto), ideal para integración.

**Cobertura:**
- `backend/tests/auth.test.js` — 7 casos sobre `/api/auth/register`, `/api/auth/login` y `/api/users/me`:
  - registro exitoso devuelve JWT,
  - email duplicado → 409,
  - contraseña corta → 400,
  - login válido,
  - login inválido → 401,
  - `/api/users` sin token → 401,
  - `/api/users/me` con token devuelve el usuario.
- `backend/tests/projects.test.js` — 6 casos CRUD sobre `/api/projects`.

**Ejecución:**
```bash
cd backend
npm test
```

**Configuración relevante:** `backend/src/db/database.js` usa SQLite **in-memory** cuando `NODE_ENV=test`, así los tests son rápidos y aislados.

**Resultado actual:** ✅ `Test Suites: 2 passed, 2 total — Tests: 13 passed, 13 total`.

### 3.2.2 Vitest + React Testing Library — Pruebas de UI (frontend)

**Herramientas:**
- **Vitest** v2: runner ultrarrápido nativo de Vite (compatible con la sintaxis Jest).
- **@testing-library/react** + **@testing-library/jest-dom**: simulación de DOM y querying centrado en el usuario (no en internals).

**Cobertura:**
- `frontend/src/tests/Login.test.jsx` — 3 casos sobre el componente `<Login />`:
  - renderiza correctamente los campos email/contraseña y el botón submit,
  - muestra el mensaje de error cuando la API devuelve credenciales inválidas,
  - persiste el JWT en `localStorage` al iniciar sesión correctamente.

**Ejecución:**
```bash
cd frontend
npm test
```

**Configuración relevante:** `vite.config.js` agrega bloque `test:` con `environment: 'jsdom'` y `setupFiles: './src/tests/setup.js'`.

**Resultado actual:** ✅ `Test Files: 1 passed (1) — Tests: 3 passed (3)`.

### 3.2.3 Playwright — Pruebas E2E (navegador real)

**Herramienta:**
- **@playwright/test** v1.49: framework E2E mantenido por Microsoft, ejecuta el flujo completo en un navegador real (Chromium en este caso), con screenshots y trazas ante fallos.

**Cobertura:**
- `e2e/tests/full-flow.spec.js`:
  - **Escenario 1** (camino feliz, 5 pasos): registro → dashboard → crear proyecto → crear tarea → logout.
  - **Escenario 2** (camino de error): login con credenciales inválidas muestra mensaje de error.

**Ejecución (requiere ambos servidores corriendo):**
```bash
cd e2e
npm install
npx playwright install chromium
npm test                 # headless
npm run test:headed      # con UI visible
npm run report           # ver reporte HTML
```

**Resultado:** ejecutable cuando ambos servidores estén levantados. Genera un reporte HTML con screenshots de fallos en `e2e/playwright-report/`.

### Resumen de cobertura

| Herramienta | Tipo | Archivos | Casos | Estado |
|---|---|---|---|---|
| Jest + Supertest | API (integración) | 2 | 13 | ✅ 13/13 pasan |
| Vitest + RTL | Componente UI | 1 | 3 | ✅ 3/3 pasan |
| Playwright | E2E | 1 | 2 | ⏳ listo para ejecutar |
| **TOTAL** | — | **4** | **18** | — |

### Por qué estas tres herramientas optimizan el servicio

1. **Jest + Supertest** detecta regresiones de API antes del merge: cada PR ejecuta los 13 casos en CI (~2 segundos). Cualquier cambio que rompa `/api/auth` se bloquea automáticamente.
2. **Vitest + RTL** garantiza que la UI no se rompe por refactors: el componente Login no se publica sin validar que muestra errores y persiste tokens.
3. **Playwright** valida el sistema *completo* desde la perspectiva del usuario final: si el backend, frontend y BD trabajan juntos, todo el flujo funciona. Es la red de seguridad final antes de un release.

Combinadas, las tres pirámides de pruebas (unitaria, integración, E2E) reducen los bugs en producción y aumentan la confianza en cada release.
