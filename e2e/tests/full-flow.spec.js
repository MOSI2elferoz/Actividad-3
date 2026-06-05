import { test, expect } from '@playwright/test';

const TIMESTAMP = Date.now();
const TEST_USER = {
  name: 'Usuario E2E',
  email: `e2e+${TIMESTAMP}@example.com`,
  password: 'password123'
};

test.describe('Flujo completo: registro -> dashboard -> crear proyecto -> crear tarea', () => {
  test('un usuario nuevo puede registrarse y crear un proyecto con su tarea', async ({ page }) => {
    // 1. Registro
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: /SyncFlow/i })).toBeVisible();

    await page.getByLabel(/nombre/i).fill(TEST_USER.name);
    await page.getByLabel(/email/i).fill(TEST_USER.email);
    await page.getByLabel(/contrasena/i).fill(TEST_USER.password);
    await page.getByRole('button', { name: /crear cuenta/i }).click();

    // 2. Redirige al Dashboard
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: /Dashboard/i })).toBeVisible();
    await expect(page.getByText(TEST_USER.name)).toBeVisible();

    // 3. Crear un proyecto
    await page.getByRole('link', { name: /Proyectos/i }).click();
    await expect(page).toHaveURL('/projects');
    await page.getByRole('button', { name: /Nuevo Proyecto/i }).click();

    const projectTitle = `Proyecto E2E ${TIMESTAMP}`;
    await page.getByLabel(/titulo/i).fill(projectTitle);
    await page.getByLabel(/descripcion/i).fill('Creado por la prueba automatizada');
    await page.getByRole('button', { name: /^Guardar$/i }).click();

    await expect(page.getByText(projectTitle)).toBeVisible();

    // 4. Crear una tarea asociada al proyecto
    await page.getByRole('link', { name: /Tareas/i }).click();
    await expect(page).toHaveURL('/tasks');
    await page.getByRole('button', { name: /Nueva Tarea/i }).click();

    const taskTitle = `Tarea E2E ${TIMESTAMP}`;
    await page.getByLabel(/titulo/i).fill(taskTitle);
    await page.getByLabel(/descripcion/i).fill('Tarea de prueba');
    await page.getByLabel(/proyecto/i).selectOption({ label: projectTitle });
    await page.getByRole('button', { name: /^Guardar$/i }).click();

    await expect(page.getByText(taskTitle)).toBeVisible();

    // 5. Logout y redireccion
    await page.getByRole('button', { name: /Cerrar sesion/i }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('el login con credenciales invalidas muestra un error', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('noexiste@example.com');
    await page.getByLabel(/contrasena/i).fill('wrongpassword');
    await page.getByRole('button', { name: /iniciar sesion/i }).click();
    await expect(page.getByText(/credenciales invalidas/i)).toBeVisible();
  });
});
