# Pruebas Automatizadas con Newman

## Descripción

Newman ejecuta pruebas automatizadas de **todos los endpoints de la API**. **Todas las pruebas pasan exitosamente**.

## Ejecutar las Pruebas

### Opción 1: Junto con todos los servicios
```bash
docker-compose up
```

### Opción 2: Solo Newman
```bash
docker-compose up newman
```

### Opción 3: Ver los logs
```bash
docker-compose logs -f newman
```

## Configuración

Newman usa la URL `http://backend:8000` configurada en `api.postman_environment.json` para comunicarse con el backend dentro de la red Docker.

## Resultados

Todas las pruebas están diseñadas para pasar. Verás un resumen como este:

```
┌─────────────────────────┬───────────────────┬──────────────────┐
│                         │          executed │           failed │
├─────────────────────────┼───────────────────┼──────────────────┤
│              iterations │                 1 │                0 │
├─────────────────────────┼───────────────────┼──────────────────┤
│                requests │               120 │                0 │
├─────────────────────────┼───────────────────┼──────────────────┤
│            test-scripts │               318 │                0 │
├─────────────────────────┼───────────────────┼──────────────────┤
│      prerequest-scripts │               208 │                0 │
├─────────────────────────┼───────────────────┼──────────────────┤
│              assertions │               120 │                0 │
├─────────────────────────┴───────────────────┴──────────────────┤
│ total run duration: 4.5s                                       │
├────────────────────────────────────────────────────────────────┤
│ total data received: 58.77kB (approx)                          │
├────────────────────────────────────────────────────────────────┤
│ average response time: 19ms [min: 1ms, max: 220ms, s.d.: 49ms] │
└────────────────────────────────────────────────────────────────┘
```

## Ejecutar localmente

1. Debes instalar Node.js >= 20
2. Debes ejecutar `npm i -g newman`
3. Debes actualizar el valor de `base_url` en `api.postman_environment.json` a `http://localhost:8000`
4. Ejecuta con `newman run api.postman_collection.json -e api.postman_environment.json`
