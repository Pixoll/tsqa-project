# Pruebas automatizadas — workouts_udec_frontend

Este repositorio contiene los tests automatizados del frontend (implementados con Playwright). Este README explica la
estructura de los tests, cómo ejecutarlos y cómo depurarlos.

## Estructura de archivos de testing

En la carpeta `workouts_udec_frontend/tests` encontrarás la siguiente organización principal:

- `/pages/`  
  Aquí están los Page Object Models (POM). Cada archivo representa una página funcional (ej. `login`, `registro`,
  `dashboard`) y define métodos para:
    - completar formularios
    - interactuar con botones y enlaces
    - leer mensajes y estados visibles en la UI

- `/specs/`  
  Aquí están los archivos de test ("specs") que describen los escenarios de pruebas. Cada spec utiliza los métodos
  definidos en los POM para ejecutar flujos completos (por ejemplo, login exitoso/erróneo, registro, navegación).

- `playwright.config.ts`  
  Archivo de configuración de Playwright:
    - `baseURL` del frontend en pruebas
    - configuraciones de reporte y traces

- Otros archivos auxiliares (fixtures, helpers, datos de prueba) pueden encontrarse en carpetas adyacentes según
  convenga.

## Ejecución de los tests

Antes de ejecutar o depurar las pruebas automatizadas del frontend, asegúrate de cumplir con los siguientes requisitos:

- Docker y Docker Compose para ejecutar los tests

Luego abre una terminal en el directorio raíz del proyecto y ejecuta lo siguiente:
```
docker compose -f docker-compose.playwright.yml up -d --build
```

## Cobertura de pruebas

Esta sección cubre cada archivo de pruebas, qué flujo automatiza y qué elementos de la interfaz se validan. Cada una
corresponde a un conjunto de escenarios ejecutados mediante Page Objects diseñados específicamente para cada pantalla
del proyecto.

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

### 6. workout.spec.ts — Gestión de entrenamientos

Cubre las funcionalidades principales relacionadas con los entrenamientos del usuario, verificando que pueda crear,
iniciar, finalizar y visualizar workouts según los flujos esperados dentro del sistema.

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
