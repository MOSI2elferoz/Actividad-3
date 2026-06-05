# Sistema de Gestión de Proyectos — Actividad 3

Aplicación web Full-Stack construida sobre la base de Actividad 1 (EcoHub) y Actividad 2 (Sistema de Gestión de Proyectos). Esta Actividad 3 se enfoca en la administración integral del proyecto: monitoreo, pruebas, gestión de versiones y metodología Scrum.

## Stack
- **Frontend:** React 19 + Vite + React Router + Axios
- **Backend:** Node.js + Express 5 + Sequelize + SQLite
- **Auth (Sprint 1):** JWT + bcryptjs
- **Seguridad:** helmet + express-rate-limit + CORS restringido
- **Pruebas:** Jest + Supertest (API), Vitest + React Testing Library (UI), Playwright (E2E)
- **Versionamiento:** Git Flow

## Requisitos
- Node.js v18+
- npm v9+
- Git 2.x

## Ejecución local

### Backend
```bash
cd backend
npm install
node src/index.js
```
Servidor en `http://localhost:5000`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Aplicación en `http://localhost:5173`.

## Variables de entorno (backend)
Crear `backend/.env`:
```
PORT=5000
JWT_SECRET=cambia-este-secreto-en-produccion
NODE_ENV=development
```

## Pruebas

### Backend (Jest + Supertest)
```bash
cd backend
npm test
```

### Frontend (Vitest + React Testing Library)
```bash
cd frontend
npm test
```

### E2E (Playwright)
```bash
cd e2e
npm install
npx playwright install
npx playwright test
```

## Documentación de la actividad
Toda la documentación de los 7 puntos está en `docs/`:
- `01-hardware-licitacion.md` — Punto 1
- `02-monitoreo-seguridad.md` — Punto 2
- `03-pruebas.md` — Punto 3
- `04-scrum.md` — Punto 4
- `05-git-workflow.md` — Punto 5
- `06-video-script.md` — Punto 6
- `REPORTE_FINAL.md` — Reporte consolidado (Punto 7, para pegar en Word)
