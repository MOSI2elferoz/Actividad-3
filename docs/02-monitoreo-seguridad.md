# Punto 2 — Herramientas de monitoreo y configuración de seguridad

## 2.1 Propuesta de monitoreo (3 herramientas)

Se eligen tres herramientas complementarias que cubren los tres niveles típicos de observabilidad:

1. **Proceso y métricas de aplicación** → PM2
2. **Disponibilidad externa** → UptimeRobot
3. **Errores en tiempo real** → Sentry

### Herramienta 1: PM2 (Process Manager + métricas)
**Tipo:** Process manager y monitoreo de procesos Node.js.
**Costo:** open-source (gratis); PM2 Plus opcional (~$0-$80 USD/mes).

**Por qué se elige:**
- Mantiene la aplicación Node viva con auto-restart ante crashes.
- Modo cluster: aprovecha los 6 núcleos del servidor.
- Métricas en tiempo real: CPU, RAM, event loop lag, requests/s, HTTP latency.
- Logs centralizados y rotados automáticamente.

**Cómo optimiza el servicio:**
- Si el proceso Node muere por un bug, PM2 lo reinicia en milisegundos: **alta disponibilidad**.
- El cluster mode duplica el throughput sin tocar código.
- Detecta event loop blocking (operaciones síncronas pesadas) antes de que afecten a usuarios.

**Comando ejemplo de despliegue:**
```bash
pm2 start src/index.js --name syncflow-api -i max
pm2 startup
pm2 save
pm2 monit            # dashboard CLI en vivo
pm2 logs syncflow-api --lines 100
```

### Herramienta 2: UptimeRobot (monitoreo externo de disponibilidad)
**Tipo:** Servicio SaaS de uptime monitoring.
**Costo:** Free tier (50 monitores, ping cada 5 min); Pro ~$7 USD/mes.

**Por qué se elige:**
- Probas externas desde múltiples regiones del mundo: detecta caídas reales que un agente interno no vería (DNS, firewall, ISP).
- Alertas por email, SMS, Slack, webhook.
- Histórico de uptime y página de status pública.

**Cómo optimiza el servicio:**
- El monitor consume `GET https://syncflow.example.com/api/health` cada 5 minutos.
- Si recibe 3 fallas consecutivas, dispara alerta al equipo de guardia (administrador).
- Permite mostrar al cliente un porcentaje de uptime real y verificable.

**Configuración recomendada:**
| Parámetro | Valor |
|---|---|
| URL | `https://syncflow.example.com/api/health` |
| Intervalo | 5 minutos (free) o 1 minuto (Pro) |
| Timeout | 30 segundos |
| Alerta tras | 3 fallas consecutivas |
| Canales | Email + Slack + SMS al on-call |

### Herramienta 3: Sentry (error tracking en tiempo real)
**Tipo:** APM y error tracking SaaS / self-hosted.
**Costo:** Free tier (5K eventos/mes); Team ~$26 USD/mes.

**Por qué se elige:**
- Captura excepciones no manejadas en backend (Node) y frontend (React) con stack trace, breadcrumbs, contexto del usuario y release version.
- Detecta regresiones por release (asociadas a tags Git).
- Performance monitoring: detecta endpoints lentos.

**Cómo optimiza el servicio:**
- Reduce el tiempo medio de detección (MTTD) de bugs en producción de horas a segundos.
- Agrupa errores idénticos: si 1000 usuarios sufren el mismo bug, lo reporta una sola vez.
- Permite priorizar fixes por impacto (cantidad de usuarios afectados).

**Integración mínima (Express):**
```javascript
const Sentry = require('@sentry/node');
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  release: process.env.npm_package_version,
  tracesSampleRate: 0.1
});
app.use(Sentry.Handlers.requestHandler());
// ... rutas ...
app.use(Sentry.Handlers.errorHandler());
```

### Resumen comparativo

| Herramienta | Capa monitoreada | Detección de... | Costo |
|---|---|---|---|
| **PM2** | Proceso / aplicación | Crashes, alto CPU, memory leaks, event loop lag | Gratis |
| **UptimeRobot** | Red / externa | Caídas totales, DNS, latencia de red, certificado SSL | Free / $7/mes |
| **Sentry** | Lógica / errores | Excepciones, regresiones, endpoints lentos | Free / $26/mes |

Las tres se complementan: PM2 vigila el proceso, UptimeRobot la disponibilidad externa, Sentry los errores funcionales.

---

## 2.2 Configuración de seguridad implementada

Las siguientes protecciones están **ya implementadas** en el código del backend (rama `feature/security-hardening`, archivo `backend/src/index.js`):

### 1. Helmet (encabezados HTTP seguros)
```javascript
const helmet = require('helmet');
app.use(helmet());
```
Establece automáticamente: `X-DNS-Prefetch-Control`, `X-Frame-Options`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Permitted-Cross-Domain-Policies`, `Referrer-Policy`, `Cross-Origin-Embedder-Policy`, etc.

**Protege contra:** clickjacking, MIME sniffing, ataques XSS por inyección de CSP.

### 2. CORS con allowlist
```javascript
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(s => s.trim());
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origen no permitido por CORS'));
  },
  credentials: true
}));
```
**Protege contra:** CSRF parcial, exfiltración de tokens desde dominios maliciosos.

### 3. Rate limiting (anti-fuerza bruta y DoS)
```javascript
const apiLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
```
- 200 peticiones/15 min globales.
- **10 peticiones/15 min** en `/api/auth` (mata ataques de fuerza bruta sobre login).

### 4. Hashing de contraseñas con bcryptjs
```javascript
const hashed = await bcrypt.hash(password, 10);
```
Salt automático y cost factor 10 (recomendado por OWASP en 2025-2026).

### 5. JWT con expiración corta
```javascript
const token = jwt.sign({ id, email }, JWT_SECRET, { expiresIn: '8h' });
```
- Tokens expiran a las 8 horas: jornada laboral típica.
- Secret en `.env` (nunca committeado al repo gracias a `.gitignore`).

### 6. Validación y límite de payload
```javascript
app.use(express.json({ limit: '100kb' }));
```
Previene ataques de payload bomb que saturen RAM.

### 7. Variables de entorno con dotenv
- `.env` está en `.gitignore`.
- `.env.example` documenta las variables sin exponer secretos.

### 8. Express deshabilita `x-powered-by` (vía Helmet)
Oculta la versión del framework usado (fingerprinting).

---

## 2.3 Configuraciones de seguridad adicionales recomendadas (a nivel sistema operativo y red)

Estas configuraciones se aplican en el servidor Ubuntu 22.04, no en el código:

| Configuración | Comando / herramienta | Razón |
|---|---|---|
| Firewall (UFW) | `ufw allow 22,80,443/tcp; ufw enable` | Solo SSH y HTTP(S) abiertos. |
| Fail2ban | `apt install fail2ban` | Bloquea IPs con intentos repetidos de SSH/login. |
| HTTPS con Let's Encrypt | `certbot --nginx -d syncflow.example.com` | Cifrado TLS gratuito y renovado automático. |
| SSH solo con llave | `PasswordAuthentication no` en `sshd_config` | Elimina ataques de password sobre SSH. |
| Actualizaciones automáticas | `unattended-upgrades` | Aplica parches de seguridad sin intervención. |
| Backup diario cifrado | `rclone sync + gpg` a almacenamiento off-site | Recuperación ante ransomware o falla del RAID. |

Con estas tres herramientas de monitoreo + el hardening descrito, la plataforma se mantiene **estable en tráfico, tiempo de respuesta y protección contra ataques** como pide la actividad.
