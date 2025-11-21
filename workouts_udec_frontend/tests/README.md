# Pruebas automatizadas — workouts_udec_frontend

Este repositorio contiene los tests automatizados del frontend (implementados con Playwright). Este README explica la estructura de los tests, cómo ejecutarlos y cómo depurarlos.

## Contenido

- Instrucciones para ejecutar pruebas automatizadas del sistema
- Estructura de archivos de testing
- Comandos para ejecución y depuración
- Consejos de configuración y solución de problemas

---

## Estructura de archivos de testing

En la carpeta `workouts_udec_frontend/tests` encontrarás la siguiente organización principal:

- `/pages/`  
  Aquí están los Page Object Models (POM). Cada archivo representa una página funcional (ej. `login`, `registro`, `dashboard`) y define métodos para:
    - completar formularios
    - interactuar con botones y enlaces
    - leer mensajes y estados visibles en la UI

- `/specs/`  
  Aquí están los archivos de test (“specs”) que describen los escenarios de pruebas. Cada spec utiliza los métodos definidos en los POM para ejecutar flujos completos (por ejemplo, login exitoso/erróneo, registro, navegación).

- `playwright.config.ts`  
  Archivo de configuración de Playwright. Normalmente contiene:
    - `baseURL` del frontend en pruebas
    - browsers a usar (chromium, firefox, webkit)
    - timeouts y retries
    - configuraciones de reporte, traces y captura de vídeo

- Otros archivos auxiliares (fixtures, helpers, datos de prueba) pueden encontrarse en carpetas adyacentes según convenga.

---

## Requisitos previos

- Node.js (versión recomendada por el proyecto)
- npm o yarn
- Playwright instalado como dependencia del proyecto
- (Opcional) Docker, si el proyecto ofrece contenedores para la API o el frontend

---

## Pasos para ejecutar las pruebas

1. Abre una terminal en la raíz del proyecto `workouts_udec_frontend`.

2. Instala las dependencias:
   ```
   npm install
   ```

3. (Opcional) Levanta la aplicación y la API localmente si las pruebas requieren un backend real. Esto puede ser mediante comandos propios del proyecto o Docker:
    - Usando Docker (si existe un `docker-compose` o imagen documentada)
    - Usando scripts locales (ej. `npm run start`, `npm run start:api`)

4. Ejecuta todas las pruebas:
   ```
   npx playwright test
   ```
   Esto buscará y ejecutará todos los archivos `*.spec.ts` configurados en el proyecto.

5. Ejecuta una prueba (spec) individual:
   ```
   npx playwright test tests/specs/login.spec.ts
   ```
   Sustituye la ruta por el spec que quieras ejecutar.

---

## Ejecución avanzada y depuración

- Ejecutar en modo visual (headed):
  ```
  npx playwright test --headed
  ```

- Depurar paso a paso (abrir Inspector / modo debug):
  ```
  npx playwright test --debug
  ```

- Ver reportes HTML después de la ejecución:
  ```
  npx playwright show-report
  ```

- Ejecutar un solo test con `grep` por título:
  ```
  npx playwright test --grep "debe iniciar sesión exitosamente"
  ```

- Generar trazas, vídeos y capturas (configurable en `playwright.config.ts`):
    - Habilita `trace`, `video` o `screenshot` en la config, o usa flags/fixtures según la configuración del proyecto.

- Reintentos en CI o local:
  ```
  npx playwright test --retries=2
  ```

---

## ¿Qué hace cada tipo de archivo?

- Archivos POM (`/pages/*.ts`):  
  Definen clases que modelan las páginas (por ejemplo `LoginPage`, `RegisterPage`) con métodos para realizar acciones automatizadas (rellenar formularios, pulsar botones) y localizar elementos visibles.

- Archivos de test (“specs”, `/specs/*.spec.ts`):  
  Implementan los distintos flujos y validaciones del sistema usando los POM. Son los que contienen las expectativas (assertions) y orquestan las interacciones.

- Configuración (`playwright.config.ts`):  
  Define parámetros de ejecución (baseURL, navegadores, headless vs headed, timeouts, reporter, rutas de output para traces/vídeos).

---

## Buenas prácticas y recomendaciones

- Mantener la lógica de interacción en los POM y dejar las aserciones en los specs.
- Utilizar fixtures para datos repetitivos y para preparar/limpiar estados (p. ej. crear usuarios de prueba).
- Evitar dependencias entre tests: cada spec debe poder ejecutarse de forma aislada.
- Controlar la configuración por entorno (variables de entorno para `BASE_URL`, `API_URL`, credenciales de test).

---

## Variables de entorno útiles

- `BASE_URL` — URL del frontend bajo prueba.
- `API_URL` — URL de la API (si los tests interactúan con la API).
- `PLAYWRIGHT_BROWSER` — para forzar un navegador específico (según configuración).

Puedes exportarlas en tu terminal antes de ejecutar los tests:
```
export BASE_URL=http://localhost:3000
export API_URL=http://localhost:4000
```

(O en Windows PowerShell:)
```
$env:BASE_URL="http://localhost:3000"
```

---

## Solución de problemas comunes

- Tests lentos / timeouts:
    - Aumenta el timeout en `playwright.config.ts` o en el test puntual.
    - Revisa si la app está correctamente levantada y responde.
- Elementos no encontrados:
    - Asegura selectores robustos en los POM (evita selectores frágiles por texto o estructura).
    - Añade esperas explícitas o usa las utilidades de Playwright (`locator.waitFor()`).
- Fallos intermitentes (flaky):
    - Habilita reintentos en CI.
    - Revisa condiciones de carrera en el backend o en los datos de prueba.
- Reportes y traces:
    - Habilita `trace: 'on-first-retry'` para capturar trazas solo en reintentos fallidos.
    - Usa `npx playwright show-report` para abrir el reporte HTML con traces/vídeos.

---

## Integración CI (sugerencia)

- Ejecutar `npm ci` o `npm install` en la job.
- Levantar servicios necesarios (API / DB) o usar mocks.
- Ejecutar `npx playwright test --reporter=html` y publicar el reporte como artefacto.
- Considerar `--workers=1` si hay recursos compartidos que provocan fallos.

---

## Contacto / Mantenimiento

- Actualiza `playwright.config.ts` con los tiempos, baseURL y rutas que correspondan a tu entorno.
- Si añades nuevos POM, documenta la clase y los métodos básicos en su archivo para facilitar su uso.

---

Archivo generado por: documentación de las instrucciones de tests automatizados en `workouts_udec_frontend/tests`.
