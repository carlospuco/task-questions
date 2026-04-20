# Frontend — Tareas Priorizadas

App móvil construida con **Ionic 7 + Angular 17** (componentes standalone). Permite visualizar, crear, editar y sincronizar tareas mediante gestos táctiles.

---

## Requisitos previos

| Herramienta | Versión mínima | Verificar |
|-------------|---------------|-----------|
| Node.js | 18+ | `node --version` |
| npm | 9+ | `npm --version` |
| Docker *(opcional)* | 20+ | `docker --version` |

> El **backend debe estar corriendo** en `http://localhost:8000` antes de abrir la app.  
> Ver instrucciones en `../backend/README.md`.

---

## Opción 1 — Desarrollo local (recomendado)

```bash
# Desde la carpeta frontend/

# 1. Instalar dependencias (solo la primera vez, puede tardar 1-2 min)
npm install

# 2. Levantar servidor de desarrollo con hot-reload
npm start
```

App disponible en: **http://localhost:4200**

Cualquier cambio en el código se refleja automáticamente en el navegador sin reiniciar.

Para **detener**: `Ctrl + C`

---

## Opción 2 — Ionic CLI

```bash
# Instalar Ionic CLI globalmente (solo una vez)
npm install -g @ionic/cli

# Levantar
ionic serve

# Ver en modo dispositivo móvil (abre DevTools con vista de teléfono)
ionic serve --lab
```

---

## Opción 3 — Docker (imagen de producción con Nginx)

```bash
# Desde la carpeta frontend/

# 1. Construir la imagen (compila Angular y la sirve con Nginx)
docker build -t tareas-frontend .

# 2. Correr el contenedor
docker run -p 8080:80 tareas-frontend
```

App disponible en: **http://localhost:8080**

> En modo Docker la app apunta al backend con la URL configurada en `environment.prod.ts`.  
> Si el backend está en otra máquina, editar esa URL antes de hacer el build.

---

## Opción 4 — Docker Compose (back + front juntos)

Desde la **raíz del proyecto**:

```bash
# Levantar todo
docker-compose up --build

# En segundo plano
docker-compose up --build -d

# Ver logs
docker-compose logs -f frontend
docker-compose logs -f backend

# Detener
docker-compose down
```

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:8080 |
| Backend  | http://localhost:8000 |
| Swagger  | http://localhost:8000/docs |

---

## Estructura del proyecto

```
frontend/
├── src/
│   ├── app/
│   │   ├── home/
│   │   │   ├── home.page.ts        # Lógica: filtros, modales, gestos
│   │   │   ├── home.page.html      # Template con lista y controles
│   │   │   └── home.page.scss      # Estilos por componente
│   │   ├── task-form/
│   │   │   └── task-form.component.ts  # Modal crear / editar tarea
│   │   ├── services/
│   │   │   └── task.service.ts     # HTTP hacia el backend
│   │   ├── models/
│   │   │   └── task.model.ts       # Interfaces TS + config de prioridades
│   │   ├── app.component.ts        # Root component
│   │   └── app.routes.ts           # Rutas de la app
│   ├── environments/
│   │   ├── environment.ts          # URL del backend en desarrollo
│   │   └── environment.prod.ts     # URL del backend en producción
│   ├── theme/
│   │   └── variables.scss          # Paleta de colores Ionic
│   ├── global.scss                 # Imports de estilos Ionic
│   ├── index.html                  # HTML raíz
│   └── main.ts                     # Bootstrap Angular standalone
├── angular.json                    # Configuración del build
├── ionic.config.json
├── package.json
├── tsconfig.json
├── Dockerfile                      # Build multi-stage con Nginx
└── nginx.conf                      # Configuración de Nginx
```

---

## Cómo funciona

### Pantalla principal

```
┌─────────────────────────────────┐
│  Tareas Priorizadas        [↺]  │  ← toolbar con botón de sync
│  Total: 5  Pendientes: 3  ✓: 2  │  ← barra de estadísticas en vivo
├─────────────────────────────────┤
│  [ Todas ] [ Pendientes ] [✓]   │  ← tabs de estado
│  [Todas] [Baja] [Media] [Alta]  │  ← chips de prioridad deslizables
├─────────────────────────────────┤
│ ▌ Revisar póliza      [Alta ↑]  │  ← franja roja = alta
│   Verificar cálculos...         │
│   🕐 20/04/2026 10:30           │
│                                 │
│ ▌ Llamar al cliente   [Media —] │  ← franja amarilla = media
│                                 │
│ ▌ Archivar docs       [Baja ↓]  │  ← franja verde = baja
└─────────────────────────────────┘
                              [+]   ← FAB crear tarea
```

### Gestos táctiles

| Gesto | Acción |
|-------|--------|
| **Deslizar →** (derecha) | Botón verde: marcar como completada / pendiente |
| **Deslizar ←** (izquierda) | Botones: Editar (azul) + Eliminar (rojo) |
| **Tap en el círculo** | Alternar completada directamente sin deslizar |
| **Pull-to-refresh** | Jalar hacia abajo para sincronizar con el backend |
| **Tap en chip de prioridad** | Filtrar lista por ese nivel |
| **Tap en tab** | Filtrar por Todas / Pendientes / Hechas |

### Flujo crear tarea

1. Tocar **`+`** (esquina inferior derecha).
2. Se abre un modal desde abajo.
3. Escribir título (requerido) y descripción (opcional).
4. Elegir prioridad — el chip de preview cambia de color en tiempo real.
5. Tocar **Guardar Tarea** → se envía `POST /tasks` al backend.
6. La lista se refresca automáticamente y aparece en el orden correcto.

### Flujo editar tarea

1. Deslizar el ítem hacia la **izquierda**.
2. Tocar el botón **Editar** (azul).
3. El modal se abre con los datos actuales precargados.
4. Modificar lo que se necesite y tocar **Actualizar Tarea**.

### Flujo eliminar tarea

1. Deslizar el ítem hacia la **izquierda**.
2. Tocar el botón **Eliminar** (rojo).
3. Aparece un diálogo de confirmación.
4. Confirmar → se envía `DELETE /tasks/{id}`.

### Niveles de prioridad y colores

El sistema tiene **3 niveles** (sin urgente ni crítica):

| Nivel | Label | Score | Color de chip | Franja lateral |
|-------|-------|-------|--------------|----------------|
| `low` | Baja | 1 | Opal `#9BC1BC` | Verde grisáceo |
| `medium` | Media | 2 | Pale Spring Bud `#F4F1BB` | Amarillo suave |
| `high` | Alta | 3 | Terra Cotta `#ED6A5A` | Rojo-naranja |

La lista siempre llega **pre-ordenada desde el backend** (alta → media → baja).

---

## Cambiar la URL del backend

**En desarrollo** (`src/environments/environment.ts`):
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000',  // ← cambiar aquí
};
```

**En producción / Docker** (`src/environments/environment.prod.ts`):
```typescript
export const environment = {
  production: true,
  apiUrl: 'http://mi-servidor.com:8000',  // ← cambiar aquí
};
```

---

## Tema visual

Paleta **Terra Cotta · Pale Spring Bud · Opal · Robin Egg Blue** definida en `src/theme/variables.scss`:

| Variable Ionic | Color | Uso |
|---------------|-------|-----|
| `--ion-color-primary` | Robin Egg Blue `#36C9C6` | Toolbar, FAB, botones |
| `--ion-color-danger` | Terra Cotta `#ED6A5A` | Prioridad alta, eliminar |
| `--ion-color-warning` | Pale Spring Bud `#F4F1BB` | Prioridad media |
| `--ion-color-secondary` | Opal `#9BC1BC` | Prioridad baja |
| `--ion-color-dark` | Teal oscuro `#0C1E1E` | Fondo modo oscuro |

El **modo oscuro** se activa automáticamente según la preferencia del sistema operativo (`prefers-color-scheme: dark`).

---

## Solución de problemas comunes

| Error | Causa probable | Solución |
|-------|---------------|----------|
| `npm install` falla con permisos | Windows bloqueando scripts | Correr terminal como Administrador |
| `Cannot find module '@angular/core'` | `node_modules` incompleto | Borrar `node_modules/` y correr `npm install` de nuevo |
| La app carga pero no aparecen tareas | Backend no está corriendo | Levantar el backend primero (`uvicorn app.main:app --reload`) |
| Error de CORS en consola | Backend en otro puerto | Verificar que `apiUrl` en `environment.ts` coincide con el puerto real del backend |
| Puerto 4200 ocupado | Otro proceso en uso | `npm start -- --port 4201` |
| `ng: command not found` | Angular CLI no instalado globalmente | `npm install -g @angular/cli` |
| Build de Docker falla en `ng build` | Memoria insuficiente | Aumentar memoria de Docker Desktop a ≥ 4 GB en Settings → Resources |
