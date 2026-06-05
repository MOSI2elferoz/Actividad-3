# Pruebas E2E (Playwright)

Estas pruebas validan el flujo completo de la aplicacion desde el navegador.

## Prerequisitos
- Backend corriendo en `http://localhost:5000`
- Frontend corriendo en `http://localhost:5173`

## Instalacion (solo la primera vez)
```bash
cd e2e
npm install
npx playwright install chromium
```

## Ejecucion
```bash
# Modo headless (en segundo plano)
npm test

# Con navegador visible
npm run test:headed

# Ver reporte HTML
npm run report
```

## Variable de entorno opcional
- `E2E_BASE_URL` (default: `http://localhost:5173`)
