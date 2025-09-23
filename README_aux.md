# 🐳 Guía de Uso: docker-compose para Workout Tracker

Este documento te guía para levantar, monitorear y manejar el estado de todos los contenedores de tu stack **Workout Tracker** usando Docker Compose.

---

## 📦 **Requisitos Previos**

- Docker y Docker Compose instalados en tu sistema.
  - Verifica con:  
    ```bash
    docker --version
    docker compose version
    ```
- Estructura de carpetas:
  ```
  .
  ├── docker-compose.yml
  ├── workouts_udec_backend/
  │   ├── Dockerfile
  │   └── .env
  └── workouts_udec_frontend/
      ├── Dockerfile
      └── .env
  ```

---

## 🚀 **Cómo levantar el stack**

Desde la raíz del proyecto (donde está `docker-compose.yml`):

### 1. **Build y start de todos los servicios**
```bash
docker compose up --build
```
- Esto construirá las imágenes y levantará los servicios: `db`, `backend`, y `frontend`.
- Los logs de todos los servicios aparecerán en pantalla.

### 2. **Levantar en segundo plano (detached)**
```bash
docker compose up -d --build
```
- Esto permite seguir usando la terminal mientras los servicios corren en segundo plano.

---

## 🕵️‍♂️ **Monitorear el estado de los contenedores**

### 1. **Ver estado general**
```bash
docker compose ps
```
- Muestra el estado (`running`, `healthy`, `unhealthy`, etc.) de cada contenedor.

### 2. **Ver logs de todos los servicios**
```bash
docker compose logs -f
```
- Muestra logs en tiempo real.  
- Puedes ver logs de un servicio específico (ejemplo: backend):
  ```bash
  docker compose logs -f backend
  ```

### 3. **Ver detalles de healthchecks**
- El estado `healthy`/`unhealthy` aparece en la columna `STATE` de `docker compose ps`.
- Si un servicio no está `healthy`, revisa sus logs para diagnosticar el problema.

---

## 🛑 **Detener y eliminar todos los servicios**

### 1. **Detener los contenedores (sin borrar datos de DB)**
```bash
docker compose down
```

### 2. **Detener y borrar contenedores, redes y volúmenes (ADVERTENCIA: borra la base de datos)**
```bash
docker compose down -v
```

---

## 🔄 **Rebuild forzado si cambias Dockerfile o dependencias**
```bash
docker compose up -d --build
```

---

## 🗂️ **Puertos de acceso por defecto**

- **Frontend:** http://localhost:5173
- **Backend/API:** http://localhost:8000
- **PostgreSQL:** localhost:5432 (solo accesible localmente)

---

## 🧑‍💻 **Tips útiles**

- Puedes entrar a un contenedor para inspección:
  ```bash
  docker compose exec backend bash
  ```
- Para ver variables de entorno dentro de un contenedor:
  ```bash
  docker compose exec backend env
  ```
- Para ver el estado de healthchecks en detalle:
  ```bash
  docker inspect --format='{{json .State.Health}}' <container_name>
  ```

---

## 🏁 **Resumen de comandos principales**

| Acción                                 | Comando                                    |
|-----------------------------------------|--------------------------------------------|
| Build y levantar servicios              | `docker compose up --build`                |
| Levantar en segundo plano               | `docker compose up -d --build`             |
| Ver estado de contenedores              | `docker compose ps`                        |
| Ver logs de todos/uno                   | `docker compose logs -f [servicio]`        |
| Detener servicios                       | `docker compose down`                      |
| Detener y borrar todo (incluyendo DB)   | `docker compose down -v`                   |
| Ingresar a un contenedor                | `docker compose exec backend bash`         |

---

## 📚 **Más info**

- [Documentación oficial de Docker Compose](https://docs.docker.com/compose/)
- [Guía sobre healthchecks](https://docs.docker.com/compose/compose-file/compose-file-v3/#healthcheck)

---