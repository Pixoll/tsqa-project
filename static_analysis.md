# Análisis Estático Backend - Herramienta: autoflake

## Presentación de autoflake

Autoflake es una herramienta de análisis estático para Python con capacidades bien definidas,
este se encarga principalmente de detectar y eliminar automáticamente importaciones y variables no utilizadas en el
codigo.
Manteniendo asi un codigo más limpio, legible y facil de mantener.

## Resultados

Para fines practicos de la actividad, para realizar el analysis de la carpeta principal nos aseguramos de no realizar
ningún cambio en el codigo.
Tras analizar la carpeta `app/`, los resultados fueron los siguientes:

```console
$ autoflake --check --remove-unused-variables --remove-all-unused-imports -r app/

app\api\main_router.py: No issues detected!

app\db\__init__.py: No issues detected!

app\models\user.py: No issues detected!

app\models\workout.py: No issues detected!

app\schemas\__init__.py: No issues detected!

app\api\__init__.py: No issues detected!

app\schemas\user.py: No issues detected!

app\__init__.py: No issues detected!

app\core\__init__.py: No issues detected!

app\crud\base.py: No issues detected!

app\crud\crud_exercise.py: No issues detected!

app\crud\crud_user.py: No issues detected!

app\crud\__init__.py: No issues detected!

app\db\base.py: Unused imports/variables detected

app\db\base_class.py: No issues detected!

app\db\session.py: No issues detected!

app\models\exercise.py: No issues detected!

app\models\__init__.py: No issues detected!

app\schemas\exercise.py: No issues detected!

app\schemas\workout.py: No issues detected!

app\api\endpoints\auth.py: No issues detected!

app\api\endpoints\admin.py: No issues detected!

app\api\dependencies.py: No issues detected!

app\crud\crud_workout.py: Unused imports/variables detected

app\api\endpoints\exercises.py: No issues detected!

app\api\endpoints\users.py: No issues detected!

app\api\endpoints\__init__.py: No issues detected!

app\core\config.py: No issues detected!

app\api\endpoints\workouts.py: Unused imports/variables detected

app\core\security.py: No issues detected!


```

- **21 archivos**: No se detectaron problemas. El código está limpio respecto a imports/variables no usados.
- **3 archivos** con advertencias:
    - `app\db\base.py`: Unused imports/variables detected
    - `app\crud\crud_workout.py`: Unused imports/variables detected
    - `app\api\endpoints\workouts.py`: Unused imports/variables detected

## Retrospectiva sobre el uso de autoflake

El uso de autoflake en el backend del proyecto resultó ser rápido y sencillo. La herramienta identificó importaciones y
variables no utilizadas,
lo cual es útil para mantener el código limpio y prevenir “ruido” que puede dificultar el mantenimiento.
En este caso, la mayoría de los archivos estaban libres de problemas, lo que evidencia buenas prácticas.
Sin embargo, autoflake detectó y permitió corregir pequeños descuidos en tres archivos.

El principal valor de autoflake es que permite automatizar una tarea tediosa y propensa a errores humanos,
especialmente en proyectos grandes donde es fácil olvidar código no utilizado después de refactorizaciones o cambios
rápidos.
Además, contribuye a la mantenibilidad y legibilidad, ya que un código sin estos extras es más fácil de entender
para nuevos miembros del equipo o para futuras revisiones.

Como limitación, autoflake no detecta otros problemas más complejos (como code smells de diseño o problemas de
seguridad).
Por eso, se recomienda usarla en conjunto con otras herramientas de análisis estático más avanzadas.

En conclusión, autoflake es muy relevante para cualquier proyecto Python y especialmente útil en repositorios donde
colaboran varias personas.
Su integración en flujos de CI/CD puede mejorar la calidad del código de forma continua y automática.

---

# Análisis Estático Backend - Herramienta: Pylint

## Presentación de Pylint

Pylint es una herramienta para Python que evalúa la calidad del código, detectando errores, malas prácticas,
problemas de diseño y posibles defectos lógicos.
Además, genera una puntuación general (de 0 a 10) que refleja la calidad global del código según las convenciones de
Python.

## Resultados de Pylint

Para realizar el análisis, se ejecutó el siguiente comando desde la raíz del proyecto:
`pylint app/ > static_analysis/first_reports/pylint_report.txt`.

C0114 / C0115 / C0116: Falta de docstrings en módulos, clases y funciones.(150+ llamadas)

C0301 / C0303 / C0304: Problemas de formato (líneas largas, espacios en blanco, fin de archivo).(100+ llamadas)

W0613: Argumentos no utilizados en algunas funciones.(20 llamadas)

W0707: Uso de raise sin contexto (raise ... from ...).(5 llamadas)

R0913: Funciones con demasiados parámetros o ramas lógicas (alta complejidad ciclomática).(2 llamadas)

C0415: Importaciones dentro de funciones.(11 llamadas)

Puntuación general: 5.45/10

Esto indica una base de código sólida, aunque hay que mejorar documentación, formato y simplificación de algunas
funciones.

## Retrospectiva sobre el uso de Pylint

El análisis con Pylint resultó especialmente útil para detectar inconsistencias en estilo y prácticas de codificación.
Las observaciones más frecuentes (docstrings faltantes y formato) no afectan el funcionamiento del sistema.

Como limitación, Pylint puede generar advertencias excesivas o no críticas, por lo que es importante configurar el
archivo .pylintrc según las necesidades del proyecto

En conclusión, Pylint es una herramienta esencial para mantener la calidad del código Python. Su integración en procesos
de desarrollo continuo permite detectar problemas temprano y fomentar buenas prácticas de ingeniería de software.

---

# Análisis Estático Frontend - Herramienta: ESLint

## Presentación de ESLint

ESLint es una herramienta de análisis estático para JS/TS, React, etc. que evalúa la calidad del código, detectando
errores, malas prácticas, problemas de diseño, y posibles defectos lógicos. Además de ser una herramienta de CLI,
también tiene integración en varios editores de texto e IDE.

## Resultados de ESLint

Se usó una configuración estricta para encontrar la mayor cantidad de errores posibles.

Para realizar el análisis, se ejecutó el siguiente comando desde la raíz del proyecto:
`cd workouts_udec_frontend && npx eslint > eslint-report.txt`. Últimas 2 líneas del output:

```
...

✖ 633 problems (413 errors, 220 warnings)
  142 errors and 44 warnings potentially fixable with the `--fix` option.
```

**45 archivos** presentaron algún error o advertencia, con varios teniendo muchas de estas, de las cuales algunas son
de calidad de código, formato, tipado, uso incorrecto de operadores, uso incorrecto de React, etc.

## Retrospectiva sobre el uso de ESLint

Gracias a la gran cantidad de errores (más de 700), tomó mucho tiempo en arreglarlos todos, sin embargo, una vez todo
fue solucionado, el código resultó siendo más limpio, fácil de entender, y un poco más robusto gracias al buen uso de la
framework y el tipado. Al haber usado una configuración considerablemente estricta, también logramos aprender un poco
más sobre React comparado a lo que ya sabiamos.

Siguiendo el punto anterior, esto puede resultar en un comportamiento un tanto excesivo de la herramienta, sin embargo,
consideramos el trade-off era justificado para tener una buena calidad del software. Al igual que las herramientas
anteriores, esta no puede detectar errores de seguridad, o problemas de diseño más complejos, pese a eso sigue
siendo una excelente opción. Nos permite encontrar muchos errores que permanecen debajo de nuestras narices sin que
nos demos cuenta hasta que es muy tarde.

En conclusión, ESLint es una excelente herramienta para mantener la calidad del código de un proyecto en JS/TS,
especialmente en un proyecto con múltiples colaboradores, en donde se requiere un consenso del estilo y las reglas del
código. No solo eso, pero su habilidad de ser ejecutado como CLI permite su fácil integración a flujos de CI/CD para
automatizar reportes de calidad.
