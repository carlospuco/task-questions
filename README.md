# Tareas Priorizadas

Sistema de gestión de tareas con priorización automática.

- **Backend**: FastAPI (Python 3.12) + SQLite — API REST con lógica de ordenamiento por prioridad
- **Frontend**: Ionic 7 + Angular 17 — app móvil con gestos táctiles (deslizar para completar/eliminar)

---

## Arquitectura

```
tareas-priorizadas/
├── backend/
│   ├── app/
│   │   ├── main.py       # FastAPI routes + lógica de prioridad
│   │   ├── models.py     # SQLAlchemy ORM
│   │   ├── schemas.py    # Pydantic schemas
│   │   └── database.py   # SQLite connection
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/app/
│   │   ├── home/         # Página principal (lista con gestos)
│   │   ├── task-form/    # Modal de creación/edición
│   │   ├── services/     # TaskService (HTTP)
│   │   └── models/       # Interfaces TypeScript
│   └── Dockerfile
└── docker-compose.yml
```

### Lógica de Prioridad

Las tareas se ordenan por:
1. **Puntaje de prioridad** (descendente): Alta=3, Media=2, Baja=1
2. **Fecha de creación** (ascendente) — criterio de desempate

| Nivel  | Score | Color                        |
|--------|-------|------------------------------|
| Alta   | 3     | Terra Cotta `#ED6A5A`        |
| Media  | 2     | Pale Spring Bud `#F4F1BB`   |
| Baja   | 1     | Opal `#9BC1BC`               |

---

## Levantar con Docker (recomendado)

**Requisitos**: Docker + Docker Compose

```bash
# Clonar o descomprimir el proyecto
cd tareas-priorizadas

# Levantar ambos servicios
docker-compose up --build

# Backend disponible en: http://localhost:8000
# Frontend disponible en: http://localhost:8080
# Docs interactiva:       http://localhost:8000/docs
```

Para detener:
```bash
docker-compose down
```

---

## Levantar sin Docker

### Backend (Python)

**Requisitos**: Python 3.10+

```bash
cd backend

# Crear entorno virtual
python -m venv venv

# Activar (Linux/Mac)
source venv/bin/activate
# Activar (Windows)
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Iniciar servidor
uvicorn app.main:app --reload --port 8000
```

El servidor estará en `http://localhost:8000`  
Docs interactiva: `http://localhost:8000/docs`

### Frontend (Ionic/Angular)

**Requisitos**: Node.js 18+ y npm

```bash
cd frontend

# Instalar dependencias
npm install

# Instalar Ionic CLI globalmente (si no lo tienes)
npm install -g @ionic/cli

# Iniciar en modo desarrollo
npm start
# o con Ionic CLI:
ionic serve
```

La app estará en `http://localhost:4200`

> **Importante**: el backend debe estar corriendo antes de abrir el frontend.

---

## API Endpoints

| Método   | Ruta                         | Descripción                     |
|----------|------------------------------|---------------------------------|
| GET      | `/tasks`                     | Listar tareas (ordenadas)       |
| POST     | `/tasks`                     | Crear tarea                     |
| GET      | `/tasks/{id}`                | Obtener tarea por ID            |
| PUT      | `/tasks/{id}`                | Actualizar tarea                |
| DELETE   | `/tasks/{id}`                | Eliminar tarea                  |
| PATCH    | `/tasks/{id}/complete`       | Alternar completada/pendiente   |
| GET      | `/tasks/stats/summary`       | Estadísticas globales           |

### Filtros en GET /tasks

```
GET /tasks?completed=false          # Solo pendientes
GET /tasks?priority=high            # Solo alta prioridad
GET /tasks?completed=false&priority=medium
```

### Ejemplo de cuerpo para POST /tasks

```json
{
  "title": "Revisar propuesta de seguro",
  "description": "Revisar cálculos actuariales antes del jueves",
  "priority": "high"
}
```

---

## Gestos táctiles (Frontend)

| Gesto           | Acción                          |
|-----------------|---------------------------------|
| Deslizar →      | Marcar como completada/pendiente|
| Deslizar ←      | Opciones: Editar / Eliminar     |
| Pull-to-refresh | Sincronizar con el backend      |
| FAB (+)         | Crear nueva tarea               |
| Tap en chip     | Filtrar por prioridad           |

---

## Variables de entorno

| Variable             | Valor por defecto        | Descripción              |
|----------------------|--------------------------|--------------------------|
| `environment.apiUrl` | `http://localhost:8000`  | URL del backend (frontend)|

Para producción, editar `frontend/src/environments/environment.prod.ts`.
