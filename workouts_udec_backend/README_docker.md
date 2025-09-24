# 🚀 Backend FastAPI - Docker Execution Guide

Este documento explica cómo **construir, ejecutar, gestionar y detener** el backend de este proyecto usando Docker.

---

## 🐳 1. Construir la imagen Docker

Desde la raíz del backend (donde está el `Dockerfile`):

```bash
docker build -t workouts-backend .
```

---

## ▶️ 2. Ejecutar el contenedor

Asegúrate de tener un archivo `.env` válido con las variables de entorno requeridas en el mismo directorio que el `Dockerfile`.

```bash
docker run --env-file .env -p 8000:8000 --name workouts-backend workouts-backend
```

- `--env-file .env` carga las variables de entorno (ajusta la ruta si tu archivo está en otra ubicación).
- `-p 8000:8000` expone el puerto 8000 del contenedor en tu máquina local.
- `--name workouts-backend` es el nombre que le das al contenedor (puedes cambiarlo).

---

## 🔎 3. Acceso y verificación

- Accede a la API en: [http://localhost:8000/docs](http://localhost:8000/docs)
- Si tienes un endpoint `/health`, puedes consultar: [http://localhost:8000/health](http://localhost:8000/health)

---

## 🛑 4. Detener el contenedor

```bash
docker stop workouts-backend
```

---

## ♻️ 5. Eliminar el contenedor (opcional)

Si quieres eliminar el contenedor completamente (por ejemplo, para reconstruirlo desde cero):

```bash
docker rm workouts-backend
```

---

## 🧹 6. Limpiar imágenes (opcional)

Para eliminar la imagen creada (si necesitas espacio o quieres reconstruirla):

```bash
docker rmi workouts-backend
```

---

## ⚠️ Notas Importantes

- Asegúrate de que tu base de datos esté disponible y accesible según la configuración en tu archivo `.env`.
- Si necesitas logs en tiempo real:
  ```bash
  docker logs -f workouts-backend
  ```
- Si modificas el código fuente, vuelve a construir la imagen para aplicar los cambios.

---

¡Listo! Así puedes construir, ejecutar y gestionar el backend con Docker.