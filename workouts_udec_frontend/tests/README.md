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

## Cobertura de pruebas

Esta sección cubre cada archivo de pruebas, qué flujo automatiza y qué elementos de la interfaz se validan. Cada una corresponde a un conjunto de escenarios ejecutados mediante Page Objects diseñados específicamente para cada pantalla del proyecto.

### 1. login.spec.ts — Autenticación de usuarios

Valida todos los flujos de autenticación para usuarios y administradores.

- Flujo general
  - Carga correcta del formulario de login.
  - Interacción con inputs y envío del formulario.
  - Validación de éxito o error según la operación.

- Casos cubiertos
  - Login exitoso:
    - Completa email y contraseña válidos.
    - Verifica que la aplicación redirige a `/dashboard`.
  - Login fallido:
    - Email inexistente.
    - Contraseña incorrecta.
    - Muestra mensajes de error.
  - Validación de campos:
    - Campos vacíos.
    - Formato de email inválido.

---

### 2. register.spec.ts — Registro de cuentas
Valida el flujo completo de registro, la verificación de campos y las restricciones del backend.

- Flujo general
  - Función completa del formulario de registro.
  - Validaciones del frontend.
  - Validaciones del backend.

- Casos cubiertos
  - Registro exitoso:
    - Completa todos los campos correctamente.
    - Verifica que aparece un mensaje de éxito.
  - Email ya registrado:
    - Intenta registrar un email existente.
    - Se muestra un mensaje de error.
  - Contraseñas no coinciden:
    - Las contraseñas no coinciden.
    - Se muestra un mensaje de error.

---

### 3. dashboard.spec.ts — Panel principal del usuario
Verifica la accesibilidad del dashboard, su contenido y los flujos iniciales del usuario.

- Flujo general
  - Redirección automática al dashboard después del login.
  - Lectura de elementos visibles del Navbar.
  - Comprobación de que los permisos que modifican la interfaz.
  - Validación de éxito o error según la operación.

- Casos cubiertos
  - Para usuarios:
    - Login a su cuenta usuarios.
    - Verificación de elementos visibles según su rol.
    - Navegación hacia el perfil mediante el botón View Profile.
    - Apertura y cierre del modal Start Workout.
  - Para administradores:
    - Login a su cuenta administrador.
    - Verificación de Admin Panel visible.
    - Navegación hacia /admin.
    - Navegación hacia el perfil mediante el botón View Profile.
    - Apertura y cierre del modal Start Workout.

---

### 4. profile.spec.ts — Gestión del perfil de usuario
Simula cambios en los datos de la cuenta del usuario.

- Flujo general
  - Inicio de sesión como usuario.
  - Navegación hacia el perfil.
  - Interacción de los campos correspondiente.
  - Validación de éxito o error según la operación.

- Casos cubiertos
  - Edición de datos personales:
    - Nombre de usuario.
    - Nombre completo
    - Email.
    - Contraseña.
  - Cambio de contraseña fallido:
    - Contraseña actual incorrecta.
    - Contraseña nueva no coinciden con la de confirmacion.
  - Persistencia de cambios:
    - Tras actualizar datos, se muestra mensaje de éxito.
    - Se verifica que el backend devuelve los datos nuevos.

---

### 5. admin.spec.ts — Panel de administración
Cubre todas las herramientas avanzadas para administradores como gestión de usuarios, ejercicios y plantillas.

- Flujo general
  - Inicio de sesión como administrador.
  - Acceso al panel mediante el Navbar.
  - Navegación entre pestañas: 
    - Usuarios
    - Ejercicios
    - Plantillas
  - Interacción de los campos correspondiente.
  - Validación de éxito o error según la operación.

- Casos cubiertos
  - Gestión de Usuarios:
    - Crear nuevo usuario.
    - Editar usuario.
    - Eliminar usuario.
    - Filtrar usuarios por nombre email rol o estado.
    - Limpiar filtros y verificar que mostra todos los registros.
  - Gestión de Ejercicios:
    - Crear ejercicio en una lista nueva
    - Crear ejercicio en una lista existente
    - Filtrar Filtrar ejercicios por nombre, tipo de ejercicio o grupo muscular.
  - Gestión de Plantillas:
    - Crear plantilla.
    - Añadir ejercicios.
    - Filtrar plantillas
    - Eliminar o editar

---

### 6. workout.spec.ts — Gestión de entrenamientos
Cubre las funcionalidades principales relacionadas con los entrenamientos del usuario, verificando que pueda crear, iniciar, finalizar y visualizar workouts según los flujos esperados dentro del sistema.

- Flujo general
  - Login del usuario o admin según test
  - Navegación desde Dashboard a Workouts utilizando el Navbar.
  - Creación de entrenamientos en blanco.
  - Adición de ejercicios.
  - Manejo de sets dentro de un ejercicio.
  - Finalización o cancelación de un entrenamiento.
  - Verificación del historial de entrenamientos finalizados.

- Casos cubiertos
  - Crear un workout vacío:
    - El usuario o admin abre el modal Start Workout.
    - Selecciona la opción de entrenamiento vacío.
    - Se redirige correctamente a la vista `/workout`.
  - Añadir un ejercicio existente:
    - La página detecta si hay un workout activo.
    - El usuario continúa ese workout.
    - Abre el modal del selector de ejercicios.
    - Añade un ejercicio existente.
    - Verifica que el ejercicio aparezca en la pantalla de workout.
  - Añadir sets a un ejercicio dentro del workout:
    - Se selecciona una WorkoutExerciseCard
    - Se valida que inicialmente no tenga sets.
    - Se añaden sets con los botones correspondientes.
    - Se verifica visualmente la actualización
  - Verificar que un workout aparece en el historial:
    - Se selecciona una WorkoutExerciseCard
    - Se refresca la lista de workouts.
    - Se verifica que exista al menos un registro.
    - Se abre el detalle de un workout del historial.git push

---

## Requisitos previos

Antes de ejecutar o depurar las pruebas automatizadas del frontend, asegúrate de cumplir con los siguientes requisitos:

- Node.js (versión recomendada por el proyecto)
- Instala las dependencias del frontend npm o yarn
- Playwright instalado como dependencia del proyecto si no está instalado, ejecuta:
  ```
  npm install --save-dev @playwright/test
  npx playwright install

  ```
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
