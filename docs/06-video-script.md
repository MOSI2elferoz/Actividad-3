# Punto 6 — Guión del video de presentación

> **Duración objetivo:** 7-10 minutos.
> **Formato:** grabación de pantalla con voz en off (OBS Studio, Loom, Zoom o Xbox Game Bar).
> **Publicación:** subir a **Google Drive** (compartir > "Cualquier persona con el enlace puede ver") o **YouTube** en modo **No listado/Público**.

## Equipo recomendado
- Micrófono USB o de los audífonos.
- Resolución 1080p (1920×1080).
- Cerrar pestañas y notificaciones (Do Not Disturb).
- Tener listas las terminales y el navegador antes de grabar.

---

## Estructura del video

### 0:00 — 0:30 · Introducción
> "Hola, soy **Mosiah Villarreal**. En este video presento la Actividad 3 de la asignatura de Ingeniería Full-Stack. Voy a mostrar cómo administré integralmente el proyecto **SyncFlow** —un sistema de gestión de proyectos hecho en React + Node.js— cubriendo hardware del servidor, monitoreo, pruebas, metodología Scrum y control de versiones con Git."

**En pantalla:** título "Actividad 3 — SyncFlow" + logo o captura del Dashboard.

---

### 0:30 — 1:30 · Punto 1 — Elección de hardware y licitación
> "Para almacenar la base de datos SQLite del proyecto, elegí un servidor on-premise en lugar de un mainframe porque SQLite es un motor embebido y un mainframe estaría sobredimensionado."

> "Las especificaciones clave son: disco de 500 GB SSD en RAID 1, 16 GB de RAM ECC, conexión Gigabit en topología estrella y Ubuntu Server 22.04 LTS como sistema operativo, todo gratis y bien soportado."

> "Realicé una licitación con tres proveedores: Dell, HPE y Lenovo. Lenovo fue el más barato, pero Dell ganó la evaluación con 96 puntos sobre 100 gracias a su soporte ProSupport NBD de 3 años y línea 24/7, claves para mantener la plataforma disponible."

**En pantalla:** abrir `docs/01-hardware-licitacion.md` y mostrar:
- Tabla de especificaciones (sección 1.2).
- Tabla comparativa de proveedores (sección 1.4).
- Tabla de evaluación con el puntaje final.

---

### 1:30 — 2:30 · Punto 2 — Monitoreo y seguridad
> "Para monitoreo propuse tres herramientas complementarias: **PM2** para gestión del proceso Node y métricas; **UptimeRobot** para verificar disponibilidad desde el exterior cada 5 minutos; y **Sentry** para rastreo de errores en tiempo real, tanto en backend como en frontend."

> "En seguridad, no solo lo documenté, lo implementé en código: `helmet` para headers HTTP seguros, `express-rate-limit` con un límite estricto de 10 intentos cada 15 minutos en `/api/auth` para prevenir fuerza bruta, una allowlist de CORS controlada por variable de entorno, `bcryptjs` con cost 10 para contraseñas y JWT con expiración de 8 horas."

**En pantalla:**
- Abrir `docs/02-monitoreo-seguridad.md` y mostrar la tabla comparativa de las 3 herramientas.
- Abrir `backend/src/index.js` y resaltar las líneas de helmet, rate-limit y cors.

---

### 2:30 — 4:30 · Punto 3 — Sesión de pruebas
> "Documenté una prueba manual de cinco pasos: registro, login, creación de proyecto, creación de tarea y verificación del dashboard. La voy a ejecutar en vivo."

**En pantalla:** ejecutar la prueba manual real:
1. Levantar `cd backend; npm run dev` y `cd frontend; npm run dev`.
2. Abrir `http://localhost:5173/register`, registrar `mosiah@test.com`.
3. Logout, login.
4. Crear proyecto "Lanzamiento MVP".
5. Crear tarea "Definir alcance".
6. Volver al Dashboard y mostrar los contadores en 1 y 1.

> "Además de la prueba manual, implementé **tres frameworks** automatizados:
> 1. **Jest + Supertest** para la API: 13 casos cubriendo auth y proyectos.
> 2. **Vitest + React Testing Library** para el componente Login: 3 casos.
> 3. **Playwright** para pruebas E2E desde el navegador real: 2 escenarios."

**En pantalla:** abrir terminal y correr:
```bash
cd backend
npm test
```
Mostrar el resultado: ✅ **13 tests passing**.

Luego:
```bash
cd ../frontend
npm test
```
Mostrar: ✅ **3 tests passing**.

> "Total: 16 pruebas automatizadas verdes en ejecución local."

---

### 4:30 — 6:30 · Punto 4 — Proyecto ágil con Scrum
> "Diseñé el proyecto con Scrum. Soy el Product Owner. El equipo tiene 6 personas: Scrum Master, 3 developers, QA y yo. Mantengo el backlog priorizado con criterios MoSCoW."

> "Planifiqué 3 sprints de 2 semanas:
> - **Sprint 1**: autenticación y seguridad — 21 story points. Lo cerré con el release v1.0.0.
> - **Sprint 2**: gráficas, filtros y edición — 18 SP.
> - **Sprint 3**: dark mode, responsive y notificaciones — 16 SP."

> "Cada sprint tiene Planning, Daily a las 9:30 de 15 minutos, Review el último viernes y Retrospectiva. En la retro del Sprint 1 identificamos que subestimamos el esfuerzo de CSS y ajustamos la estimación para los siguientes."

**En pantalla:** abrir `docs/04-scrum.md`:
- Tabla del equipo (sección 4.2).
- Backlog (sección 4.3).
- Calendario del Sprint 1 con dailys y review (sección 4.4 → Sprint 1).
- Mostrar el `git tag v1.0.0` como evidencia de incremento aceptado.

---

### 6:30 — 8:30 · Punto 5 — Control de versiones con Git
> "Para el sistema de versiones uso **Git Flow**: rama `main` para producción, `develop` para integración, ramas `feature/*` por cada historia y `hotfix/*` para correcciones urgentes."

**En pantalla:** terminal:
```bash
git branch -a
git tag
git log --all --oneline --graph --decorate
```

> "Tengo 6 ramas, 2 tags y un historial limpio con merges sin fast-forward."

> "Voy a demostrar la recuperación de una versión anterior. Hubo un commit que deshabilitó los rate limiters por error..."

**En pantalla:**
```bash
git log --oneline -3
# Mostrar:
# e3b7704 Revert "chore(debug): ..."
# 1d806af chore(debug): temporary disable rate limiters

# Mostrar también el comando que se usó:
git show e3b7704 --stat
```

> "Con `git revert` recuperé el estado anterior generando un nuevo commit que deshace los cambios del problemático, manteniendo el historial intacto. Esto es seguro en ramas compartidas, a diferencia de `git reset --hard` que reescribiría la historia."

> "Finalmente, este repositorio está publicado en GitHub en modo público:" (mostrar la URL real).

---

### 8:30 — 9:30 · Punto 7 — Entregables y cierre
> "Como entregable preparé:
> - Un reporte en Word con toda la documentación.
> - Este video, subido a Google Drive en modo público.
> - El repositorio Git público con todo el código fuente, ramas, tags y prueba de recuperación de versión.

> "Gracias por su atención."

**En pantalla:** mostrar el archivo `REPORTE_FINAL.md` o la versión en Word, y el enlace de GitHub al lado del enlace del video.

---

## Checklist antes de grabar

- [ ] Backend levantado (`http://localhost:5000`).
- [ ] Frontend levantado (`http://localhost:5173`).
- [ ] Base de datos limpia: borrar `backend/database.sqlite` si quieres empezar sin usuarios.
- [ ] Ventana del navegador con `localhost:5173` y `localhost:5173/register` listas en pestañas.
- [ ] Terminal con buena tipografía y zoom 14-16pt.
- [ ] Editor (VS Code) con los archivos clave abiertos: `docs/`, `backend/src/index.js`, `backend/tests/`, `e2e/`.
- [ ] Notificaciones del sistema en silencio.
- [ ] Webcam opcional con micrófono claro.

## Checklist al subir

- [ ] El video dura entre 7 y 10 minutos.
- [ ] Resolución 1080p.
- [ ] **Modo PÚBLICO** en Google Drive o YouTube.
- [ ] Compartir el enlace en el reporte final (`docs/REPORTE_FINAL.md` y en la entrega).
- [ ] Probar el enlace desde una ventana de incógnito para confirmar que es público.
