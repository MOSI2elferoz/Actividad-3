# Punto 5 — Sistema de control de versiones (Git)

## 5.1 Resumen ejecutivo

El proyecto utiliza **Git** con un flujo de trabajo basado en **Git Flow** (Vincent Driessen, 2010) adaptado para un equipo pequeño:

- Rama `main` → código en producción, tagged en cada release.
- Rama `develop` → integración continua, base de las features.
- Ramas `feature/*` → desarrollo de cada historia de usuario.
- Ramas `hotfix/*` → correcciones urgentes contra `main`.
- **Tags semánticos** (`vMAJOR.MINOR.PATCH`) marcan cada release.

El repositorio está publicado en GitHub (URL en sección 5.6).

---

## 5.2 Creación del repositorio

```bash
# 1. Inicializar local con main como rama por defecto
git init -b main
git add .
git commit -m "chore: initial import from Proyecto 1 (Sistema de Gestion de Proyectos)"

# 2. Crear la rama de integración
git branch develop

# 3. Crear el repositorio remoto en GitHub (vacío, sin README) y vincularlo
git remote add origin https://github.com/<usuario>/syncflow-actividad-3.git

# 4. Publicar ambas ramas y los tags
git push -u origin main
git push -u origin develop
git push --tags
```

---

## 5.3 Creación de ramas y flujo de trabajo

### Diagrama de Git Flow utilizado

```
main      ────●────────●─────────────────●──────  (releases tagged)
              │ v1.0.0 │              v1.0.1
              │        │             /
develop ──────●──●──●──●──●──●──●───●──●──●──●─── (integración)
              ↑  ↑  ↑     ↑     ↑   ↑
              │  │  │     │     │   │
   feature/auth-backend   │     │   hotfix/health-api-alias
      feature/auth-frontend     │
         feature/security-hardening
                  feature/tests
```

### Convención de nombres de rama

| Tipo | Patrón | Origen | Destino al cerrar |
|---|---|---|---|
| Feature | `feature/<nombre-corto>` | `develop` | `develop` |
| Bug normal | `bugfix/<descripcion>` | `develop` | `develop` |
| Hotfix urgente | `hotfix/<descripcion>` | `main` | `main` **y** `develop` |
| Release | `release/<version>` | `develop` | `main` y `develop` |

### Comandos típicos del flujo

```bash
# Iniciar una feature
git checkout develop
git pull
git checkout -b feature/auth-backend
# ... desarrollar y committear ...
git push -u origin feature/auth-backend

# Cerrar la feature (vía Pull Request en GitHub, equivalente local)
git checkout develop
git merge --no-ff feature/auth-backend -m "Merge branch 'feature/auth-backend' into develop"
git branch -d feature/auth-backend          # opcional: borrar local
git push origin --delete feature/auth-backend  # opcional: borrar remota

# Promover a producción
git checkout main
git merge --no-ff develop -m "release: v1.0.0"
git tag -a v1.0.0 -m "Release v1.0.0 - Sprint 1"
git push --follow-tags

# Hotfix urgente
git checkout -b hotfix/health-api-alias main
# ... corregir ...
git commit -am "hotfix: expose /api/health alias for monitoring tools"
git checkout main
git merge --no-ff hotfix/health-api-alias
git tag -a v1.0.1 -m "Hotfix v1.0.1"
git checkout develop
git merge --no-ff hotfix/health-api-alias
git push --all --follow-tags
```

---

## 5.4 Historial real del proyecto

### Ramas existentes
```
* develop                       (integración)
  feature/auth-backend          (Sprint 1 backend)
  feature/auth-frontend         (Sprint 1 frontend)
  feature/security-hardening    (helmet/rate-limit/morgan)
  feature/tests                 (Jest + Vitest + Playwright)
  main                          (producción)
```

### Tags
- **v1.0.0** — Sprint 1 release (auth + seguridad + pruebas).
- **v1.0.1** — Hotfix: alias `/api/health` para herramientas de monitoreo.

### Árbol de commits (extracto real)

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
|\
| * 997d18a test: add Jest+Supertest, Vitest+RTL and Playwright suites
|/
*   76a8f59 Merge branch 'feature/security-hardening' into develop
|\
| * 91427b9 feat(security): add helmet, rate-limit, morgan, CORS allowlist and /health
|/
*   37b828e Merge branch 'feature/auth-frontend' into develop
|\
| * baaa94f feat(auth): Login/Register UI with AuthContext - Sprint 1 frontend
|/
*   87c1211 Merge branch 'feature/auth-backend' into develop
|\
| * c95bb92 feat(auth): JWT authentication with bcryptjs - Sprint 1 backend
|/
* fe81bad chore: initial import from Proyecto 1
```

Visualizable en cualquier momento con:
```bash
git log --all --oneline --graph --decorate
```

---

## 5.5 Recuperación de una versión anterior

Se demuestran **dos técnicas** de recuperación, ambas presentes en el historial real.

### Técnica 1 — `git revert` (recomendada para historial público)

**Escenario simulado:** un developer desactiva temporalmente los rate limiters para depurar el login local y olvida revertirlo antes del fin del día. El PO detecta el problema en la code review nocturna.

```bash
# El commit problemático ya está en develop:
git log --oneline -1
# 1d806af chore(debug): temporary disable rate limiters for local debugging

# Recuperar el estado previo SIN reescribir historial:
git revert HEAD --no-edit

# Resultado: nuevo commit que deshace los cambios del anterior
git log --oneline -2
# e3b7704 Revert "chore(debug): temporary disable rate limiters for local debugging"
# 1d806af chore(debug): temporary disable rate limiters for local debugging
```

**Ventajas:**
- Historial inmutable (no se reescribe).
- Seguro en ramas compartidas (no rompe a otros colaboradores).
- El commit original sigue existiendo para auditoría.

### Técnica 2 — `git checkout <tag>` (lectura de una versión histórica)

```bash
# Inspeccionar el estado exacto de v1.0.0
git checkout v1.0.0

# El working tree refleja exactamente ese release
# Para volver al desarrollo actual:
git checkout develop
```

### Técnica 3 — `git reset --hard <sha>` (uso interno, NO recomendado en ramas compartidas)

Útil únicamente para ramas locales aún no publicadas. **Reescribe historial** y debe evitarse en `main` y `develop`.

```bash
# Solo en ramas locales privadas:
git reset --hard fe81bad   # vuelve al commit inicial (DESTRUCTIVO)
```

---

## 5.6 Repositorio público en GitHub

**URL del repositorio:** `https://github.com/<usuario>/syncflow-actividad-3`

(Pendiente de actualizar con la URL real una vez creado el repositorio en GitHub.)

### Pasos para publicarlo

1. Iniciar sesión en https://github.com .
2. Clic en **+ → New repository**.
3. Nombre: `syncflow-actividad-3` (o el preferido).
4. Visibilidad: **Public** (requerido por la actividad).
5. **NO** marcar "Add a README file" ni "Add .gitignore" (ya existen localmente).
6. Crear el repo.
7. En esta máquina, ejecutar:
   ```bash
   git remote add origin https://github.com/<usuario>/syncflow-actividad-3.git
   git push -u origin main
   git push -u origin develop
   git push origin feature/auth-backend
   git push origin feature/auth-frontend
   git push origin feature/security-hardening
   git push origin feature/tests
   git push --tags
   ```

Una vez publicado, el evaluador puede inspeccionar:
- Los 6 ramas (`main`, `develop`, 4 `feature/*`).
- Los 2 tags (`v1.0.0`, `v1.0.1`).
- El historial completo de Git Flow (merges con `--no-ff`).
- El commit de revert (recuperación de versión).
