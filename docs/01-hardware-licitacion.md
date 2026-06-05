# Punto 1 — Elección del hardware del servidor y licitación

## 1.1 Contexto del proyecto

El proyecto **Sistema de Gestión de Proyectos** (heredado de la Actividad 2) es una aplicación Full-Stack con:

- **Backend:** Node.js + Express 5 + Sequelize.
- **Base de datos:** **SQLite** (motor relacional embebido, archivo `database.sqlite`).
- **Frontend:** React 19 servido por Vite.
- **Carga esperada:** equipos pequeños/medianos (5 a 50 usuarios concurrentes), lecturas predominantes, escrituras moderadas (creación de proyectos/tareas).

Dado el perfil de SQLite (archivo único, sin servicio de BD independiente, sin cluster, todo el motor corre en el mismo proceso de Node), **no se justifica un mainframe** ni una infraestructura distribuida. La opción óptima en relación costo–beneficio es una **PC servidor on-premise** de gama media con un sistema operativo Linux server.

## 1.2 Especificaciones recomendadas

| Componente | Especificación elegida | Justificación |
|---|---|---|
| **Tipo de servidor** | PC servidor en torre, on-premise | SQLite es archivo local; un mainframe estaría sobredimensionado y elevaría costos. |
| **CPU** | Intel Xeon E-2336 (6 núcleos / 12 hilos, 2.9 GHz) | Suficiente para Node.js + Sequelize; deja margen para escalar a 50+ usuarios concurrentes. |
| **Disco duro** | 500 GB SSD NVMe (en RAID 1 con un segundo SSD de 500 GB) | SQLite es un único archivo. SSD reduce latencia de I/O (crítico en escrituras). RAID 1 garantiza tolerancia a fallo de un disco. |
| **Memoria RAM** | 16 GB DDR4 ECC | Node + Sequelize + cache de SQLite cabe holgadamente en 2-4 GB; 16 GB permiten correr PM2, monitoreo y el SO sin saturar. ECC reduce errores de memoria en operación 24/7. |
| **Red** | NIC Gigabit Ethernet (1 Gbps), topología estrella vía switch administrado | Conexión cliente-servidor de baja latencia en LAN; switch administrado permite VLANs y QoS. |
| **Sistema operativo** | Ubuntu Server 22.04 LTS (64-bit) | Gratuito, ampliamente documentado, soporte LTS hasta 2027, compatible nativo con Node.js. |
| **UPS** | APC Smart-UPS 1500VA | Protege contra cortes de luz y picos de tensión. |

## 1.3 Justificación detallada

### Disco duro
SQLite almacena toda la base de datos en un único archivo. Para una aplicación de gestión de proyectos con cientos de tareas/proyectos, el tamaño del archivo se medirá en MB (no en GB). Sin embargo, se elige **500 GB SSD** para:

- Cubrir logs (morgan, PM2), respaldos diarios versionados, posibles archivos adjuntos futuros.
- SSD por latencia de I/O: SQLite hace `fsync` en cada commit para garantizar durabilidad. Un HDD impactaría notablemente.
- RAID 1 para tolerancia a fallo (mirroring): la BD continúa disponible si un disco falla.

### Memoria RAM
Node.js + Express ronda 50-150 MB por proceso. SQLite reserva un cache configurable (por defecto 2 MB, recomendable subirlo a 64 MB). El SO Ubuntu Server consume ~500 MB. Con 16 GB GB hay margen para:

- Correr PM2 con 2 instancias del backend en cluster mode (~300 MB total).
- Page cache del kernel para acelerar lecturas del archivo SQLite.
- Agentes de monitoreo (Prometheus node-exporter, Sentry SDK).

ECC es recomendable porque la memoria con error correcto evita corrupciones silenciosas en una BD que vive en RAM cache.

### Topología de red
**Topología estrella** con un switch Gigabit administrado central:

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
           │Cliente1│ │Cliente│ │ ...   │
           └────────┘ └──────┘ └───────┘
```

Ventajas: aislamiento (caída de un cliente no afecta a otros), fácil diagnóstico, escalable agregando puertos al switch. El switch administrado permite separar el segmento del servidor en su propia VLAN, restringiendo el tráfico SSH a una subred de administración.

### Sistema operativo
**Ubuntu Server 22.04 LTS** porque:

- **Costo:** licencia gratuita.
- **Estabilidad:** versión LTS con soporte hasta abril 2027.
- **Ecosistema Node.js:** instalación trivial vía NodeSource o nvm.
- **Seguridad:** actualizaciones automáticas con `unattended-upgrades`, soporte nativo para `ufw` (firewall) y `fail2ban`.
- **Comunidad:** la mayor parte de la documentación de Express, PM2, Nginx, Sequelize y SQLite asume Linux.

Una alternativa válida sería Windows Server, pero el costo de licencia (~$500-800 USD) no se justifica para una aplicación Node.js.

---

## 1.4 Licitación

Se solicitan cotizaciones a **tres proveedores reconocidos** del mercado mexicano para una configuración equivalente. Criterios de evaluación:

- **Precio** (60% del puntaje).
- **Soporte y SLA** (25%).
- **Garantía y entrega** (15%).

### Comparativa de propuestas

| Proveedor | Modelo | CPU | RAM | Disco | Precio (MXN, IVA incl.) | Garantía | Soporte | SLA |
|---|---|---|---|---|---|---|---|---|
| **Dell Technologies México** | PowerEdge T150 | Xeon E-2336 (6c) | 16 GB ECC | 2× 480 GB SSD SATA RAID 1 | **$48,500** | 3 años ProSupport NBD | Línea 24/7, técnico al día siguiente | Resolución < 24 h |
| **HPE México** | ProLiant ML30 Gen11 | Xeon E-2434 (4c) | 16 GB ECC | 2× 480 GB SSD SAS RAID 1 | **$53,200** | 3 años Foundation Care 9×5 | Lun-Vie 9-18, soporte remoto | Resolución < 48 h |
| **Lenovo México** | ThinkSystem ST50 V2 | Xeon E-2324G (4c) | 16 GB ECC | 2× 480 GB SSD SATA RAID 1 | **$45,900** | 1 año on-site (extensible) | Soporte por ticket, sin teléfono 24/7 | Sin SLA formal |

### Evaluación

| Criterio | Peso | Dell (T150) | HPE (ML30) | Lenovo (ST50) |
|---|---|---|---|---|
| Precio (menor = mejor) | 60% | 56/60 | 51/60 | **60/60** |
| Soporte y SLA | 25% | **25/25** | 18/25 | 12/25 |
| Garantía | 15% | **15/15** | 13/15 | 8/15 |
| **TOTAL (100)** |  | **96** | 82 | 80 |

### Proveedor elegido: **Dell PowerEdge T150**

Aunque Lenovo gana en precio (~$2,600 MXN más barato), la diferencia se justifica con creces por:

1. **ProSupport NBD de 3 años**: ante una falla de hardware en producción, Dell envía técnico al día siguiente (clave para no impactar al usuario final).
2. **Línea de soporte 24/7**: critical para una administración integral de plataforma como pide la actividad.
3. **CPU superior** (6 núcleos vs 4 de HPE/Lenovo): margen para escalar a 50-100 usuarios sin reemplazar hardware.

El sobreprecio del 5.7% se compensa con el valor del SLA, especialmente porque el rol que ocupa el administrador de plataforma debe minimizar tiempos de caída.

---

## 1.5 Costo total estimado del setup inicial

| Concepto | Costo (MXN) |
|---|---|
| Servidor Dell PowerEdge T150 | 48,500 |
| UPS APC Smart-UPS 1500VA | 6,800 |
| Switch administrado Cisco SG250-10P | 7,500 |
| Cableado Cat6 y rack pequeño | 3,200 |
| Sistema operativo Ubuntu Server 22.04 LTS | 0 |
| **Total CAPEX** | **66,000** |
| OPEX mensual (luz + internet empresarial 100 Mbps) | ~2,500 |
