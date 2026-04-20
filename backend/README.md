# Backend — Tareas Priorizadas API

API REST construida con **FastAPI + SQLAlchemy + SQLite**. Gestiona tareas y las devuelve siempre ordenadas por prioridad de mayor a menor.

---

## Requisitos previos

| Herramienta | Versión mínima | Verificar |
|-------------|---------------|-----------|
| Python | 3.10+ | `python --version` |
| pip | cualquiera | `pip --version` |
| Docker *(opcional)* | 20+ | `docker --version` |

---

## Opción 1 — Entorno virtual (recomendado para desarrollo)

```bash
# Desde la carpeta backend/

# 1. Crear el entorno virtual (solo la primera vez)
python -m venv venv

# 2. Activar el entorno
venv\Scripts\activate          # Windows CMD / PowerShell
source venv/bin/activate       # Linux / Mac / Git Bash

# 3. Instalar dependencias (solo la primera vez)
pip install -r requirements.txt

# 4. Levantar el servidor con hot-reload
uvicorn app.main:app --reload --port 8000
```

Para **detener** el servidor: `Ctrl + C`

Para **desactivar** el venv cuando termines: `deactivate`

---

## Opción 2 — Docker (imagen aislada)

```bash
# Desde la carpeta backend/

# Construir la imagen
docker build -t tareas-backend .

# Correr el contenedor
#   -p 8000:8000  → expone el puerto
#   -v $(pwd)/data:/app  → persiste la base de datos fuera del contenedor
docker run -p 8000:8000 -v tareas-data:/app tareas-backend
```

Para **detener**: `Ctrl + C` o `docker stop tareas-backend`

---

## Opción 3 — Docker Compose (back + front juntos)

Desde la **raíz del proyecto** (donde está `docker-compose.yml`):

```bash
# Levantar ambos servicios en segundo plano
docker-compose up --build -d

# Ver los logs en tiempo real
docker-compose logs -f

# Detener todo
docker-compose down

# Detener y borrar datos persistidos
docker-compose down -v
```

Con Docker Compose el backend queda en `http://localhost:8000` y el frontend en `http://localhost:8080`.

---

## URLs una vez levantado

| URL | Descripción |
|-----|-------------|
| http://localhost:8000 | Health check (`{"status":"ok"}`) |
| http://localhost:8000/docs | **Swagger UI** — prueba los endpoints aquí |
| http://localhost:8000/redoc | Documentación alternativa |
| http://localhost:8000/tasks | Lista de tareas (JSON) |

---

## Estructura del proyecto

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py       # Rutas FastAPI + lógica de ordenamiento
│   ├── models.py     # Modelo SQLAlchemy → tabla `tasks` en SQLite
│   ├── schemas.py    # Validación de entrada/salida con Pydantic
│   └── database.py   # Conexión y sesión SQLite
├── requirements.txt  # Dependencias Python
├── Dockerfile        # Imagen de producción
└── tasks.db          # Base de datos SQLite (se crea automáticamente)
```

---

## Cómo funciona

### Base de datos

Usa **SQLite** — un archivo `tasks.db` que se crea solo la primera vez que arranca el servidor. No necesita instalación ni configuración extra. Para resetearla simplemente borra el archivo y reinicia.

### Modelo de tarea

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | int | PK auto-incremental |
| `title` | string (max 200) | Título requerido |
| `description` | string (max 1000) | Detalle opcional |
| `priority` | enum | `low` · `medium` · `high` (Baja · Media · Alta) |
| `completed` | bool | `false` por defecto |
| `created_at` | datetime | Se asigna automáticamente |
| `updated_at` | datetime | Se actualiza en cada PUT |

El campo calculado `priority_score` no se guarda en BD — se calcula al serializar la respuesta.

### Lógica de prioridad

El sistema maneja **3 niveles** con un puntaje interno:

```
high   → 3  (Alta)
medium → 2  (Media)
low    → 1  (Baja)
```

Al listar tareas se ordenan así:

```python
sorted(tasks, key=lambda t: (-PRIORITY_ORDER[t.priority], t.created_at))
```

1. Primero las de mayor puntaje (alta prioridad arriba).
2. Si dos tareas tienen la misma prioridad, va primero la más antigua.

---

## Endpoints

| Método | Ruta | Body | Descripción |
|--------|------|------|-------------|
| `GET` | `/tasks` | — | Lista tareas ordenadas por prioridad |
| `POST` | `/tasks` | `TaskCreate` | Crea una tarea nueva |
| `GET` | `/tasks/{id}` | — | Obtiene una tarea por ID |
| `PUT` | `/tasks/{id}` | `TaskUpdate` | Actualiza campos de una tarea |
| `DELETE` | `/tasks/{id}` | — | Elimina una tarea |
| `PATCH` | `/tasks/{id}/complete` | — | Alterna completada ↔ pendiente |
| `GET` | `/tasks/stats/summary` | — | Totales y conteo por prioridad |

### Filtros disponibles en `GET /tasks`

```
GET /tasks                            → todas
GET /tasks?completed=false            → solo pendientes
GET /tasks?completed=true             → solo completadas
GET /tasks?priority=high              → solo prioridad alta
GET /tasks?completed=false&priority=high
```

### Ejemplos de body

**Crear tarea (`POST /tasks`)** — `priority` acepta `low`, `medium` o `high`:
```json
{
  "title": "Revisar póliza vida",
  "description": "Verificar cálculos actuariales antes del viernes",
  "priority": "high"
}
```

**Actualizar tarea (`PUT /tasks/1`):**
```json
{
  "priority": "medium",
  "completed": true
}
```

**Respuesta típica:**
```json
{
  "id": 1,
  "title": "Revisar póliza vida",
  "description": "Verificar cálculos actuariales antes del viernes",
  "priority": "high",
  "completed": false,
  "priority_score": 3,
  "created_at": "2026-04-20T10:30:00",
  "updated_at": null
}
```

---

## Solución de problemas comunes

| Error | Causa | Solución |
|-------|-------|----------|
| `ModuleNotFoundError: fastapi` | Venv no activado o deps no instaladas | Activar venv y correr `pip install -r requirements.txt` |
| `Address already in use :8000` | Otro proceso usa el puerto | Cambiar puerto: `uvicorn app.main:app --port 8001` |
| `dependency conflicts` en pip | Conflictos con paquetes globales | Usar venv aislado (Opción 1) |
| `OperationalError: no such table` | `tasks.db` corrupto | Borrar `tasks.db` y reiniciar |
| CORS error en el frontend | Backend no permite origen del front | Ya está configurado `allow_origins=["*"]` — verificar que el back esté corriendo |
