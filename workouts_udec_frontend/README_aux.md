# 🚀 Frontend React/Vite - Docker Execution Guide

Este documento explica cómo **construir, ejecutar, gestionar y detener** el frontend de este proyecto usando Docker (multi-stage build + Nginx).

---

## 🐳 1. Construir la imagen Docker

Desde la raíz del frontend (donde está el `Dockerfile`):

```bash
docker build -t workouts-frontend .
```

---

## ▶️ 2. Ejecutar el contenedor

Asegúrate de tener un archivo `.env` válido si tu build lo requiere (ejemplo: variables para Vite).

```bash
docker run -p 8080:80 --name workouts-frontend workouts-frontend
```

- `-p 8080:80` expone el puerto 80 del contenedor (Nginx) en tu máquina local en el puerto 8080.
- `--name workouts-frontend` es el nombre del contenedor (puedes cambiarlo).

---

## 🔎 3. Acceso y verificación

- Accede al frontend en: [http://localhost:8080](http://localhost:8080)
- Si quieres ver el healthcheck manualmente, entra a la raíz: [http://localhost:8080/](http://localhost:8080/)

---

## 🛑 4. Detener el contenedor

```bash
docker stop workouts-frontend
```

---

## ♻️ 5. Eliminar el contenedor (opcional)

Si quieres eliminar el contenedor completamente:

```bash
docker rm workouts-frontend
```

---

## 🧹 6. Limpiar imágenes (opcional)

Para eliminar la imagen creada:

```bash
docker rmi workouts-frontend
```

---

## ⚠️ Notas Importantes

- Si cambias el código fuente, debes volver a construir la imagen para ver los cambios.
- Si usas variables de entorno para el build de Vite/React, asegúrate de configurarlas correctamente antes de construir.
- Para ver logs en tiempo real:
  ```bash
  docker logs -f workouts-frontend
  ```

---

¡Listo! Así puedes construir, ejecutar y gestionar el frontend con Docker y Nginx.
