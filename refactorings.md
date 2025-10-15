# Refactorizaciones - Autoflake
Como parte del proceso de mejora de la calidad de código, se utilizó la herramienta de análisis estático **autoflake** 
para identificar y eliminar importaciones y variables no utilizadas en el backend del proyecto.

---

## Refactorización 1: Limpieza de imports y variables no utilizadas en `app/db/base.py`

### Contexto
Durante el análisis con autoflake, se detectaron importaciones y variables no utilizadas en `app/db/base.py`.

### Motivo
Las importaciones y variables no utilizadas pueden generar confusión, dificultar la lectura y el mantenimiento del
código, y ser fuente de errores en futuras modificaciones.

### Solución
Se aplicó autoflake para eliminar automáticamente los imports y variables no utilizados, conservando únicamente el
código necesario para el funcionamiento del módulo.
```console
autoflake --in-place --remove-unused-variables --remove-all-unused-imports app/db/base.py
```
### Ventaja
El archivo es ahora más claro, fácil de mantener y menos propenso a errores por residuos de código.

---

## Refactorización 2: Limpieza de imports y variables no utilizadas en `app/crud/crud_workout.py`

### Contexto
El análisis realizado con autoflake detectó la presencia de importaciones y variables no utilizadas en `app/crud/crud_workout.py`.

### Motivo
Mantener código innecesario contribuye a la acumulación de deuda técnica, dificulta el mantenimiento y puede inducir a 
errores al dar la impresión de que ciertas dependencias o variables son relevantes cuando no lo son.

### Solución
Se aplicó autoflake para eliminar automáticamente los imports y variables no utilizados, asegurando que el archivo contenga únicamente el código necesario.
```console
autoflake --in-place --remove-unused-variables --remove-all-unused-imports app/crud/crud_workout.py
```
### Ventaja
La limpieza del archivo lo hace más legible, reduce el ruido visual y facilita futuras tareas de mantenimiento o ampliación.

---

## Refactorización 3: Limpieza de imports y variables no utilizadas en `app/api/endpoints/workouts.py`

### Contexto
El análisis con autoflake identificó importaciones y/o variables no utilizadas en `app/api/endpoints/workouts.py`.

### Motivo
El código residual, como los imports y variables no utilizados, puede generar confusión, aumentar la deuda técnica y 
dificultar el mantenimiento y la comprensión del archivo, especialmente en módulos vinculados a la lógica de negocio
y endpoints de la API.

### Solución
Se utilizó autoflake para eliminar automáticamente los imports y variables innecesarios, asegurando que el archivo solo contenga el código relevante y activo.
```console
autoflake --in-place --remove-unused-variables --remove-all-unused-imports app/api/endpoints/workouts.py
```
### Ventaja
El archivo resultante es más limpio, sencillo de entender y menos propenso a confusiones o errores derivados de código 
residual, lo que facilita su mantenimiento y futuras ampliaciones.

---

# Refactorizaciones - Pylint

De la misma forma como parte del proceso de mejora de la calidad de código, se utilizó la herramienta de análisis estático Pylint para identificar problemas de estilo, documentación y posibles errores en el backend del proyecto.

## Refactorización 1: Agregar docstrings faltantes en módulos, clases y funciones

### Contexto
Pylint detectó múltiples advertencias C0114 / C0115 / C0116 por ausencia de docstrings en módulos, clases y funciones, especialmente en archivos como `app/crud/crud_user.py` y `app/models/exercise.py`.

### Motivo
La falta de docstrings dificulta la comprensión del código, reduce su mantenibilidad y complica el trabajo de nuevos miembros del equipo o de revisiones futuras.

### Solución
Se puede agregar docstrings descriptivos en los módulos principales del proyecto (main.py, crud_workout.py, workouts.py, entre otros), siguiendo el formato estándar de Python.

### Ventaja
El código es más autoexplicativo y cumple con las convenciones de documentación, mejorando su mantenibilidad y comprensión general.

---

## Refactorización 2: Ajustes de estilo y formato

### Contexto
Pylint reportó advertencias de estilo C0301 / C0303 / C0304, como líneas demasiado largas, espacios en blanco innecesarios y fin de archivo incorrecto.

### Motivo
El código que no sigue las convenciones de estilo PEP8 es más difícil de leer y mantener, especialmente en proyectos colaborativos.

### Solución
Se corrige manualmente las líneas que excedan los 100 caracteres, se eliminan espacios en blanco innecesarios.
También se puede utilizar la herramienta autopep8 para aplicar correcciones automáticas de estilo.
`autopep8 --in-place --aggressive --recursive app/`

### Ventaja
El código queda visualmente más limpio y fácil de mantener, además de cumplir con las normas de estilo recomendadas para proyectos Python.

---

## Refactorización 3: Reducción de parámetros en funciones complejas

### Contexto
Pylint detectó advertencias R0913 y W0613 en funciones relacionadas con la creación y actualización de entidades con demasiados parámetros o parametros no utilisados.

### Motivo
Las funciones con demasiados parámetros son difíciles de mantener, probar y extender. Además, suelen indicar la falta de encapsulación de datos o la necesidad de utilizar objetos o esquemas.

### Solución
Se modifican las funciones para reducir el número de argumentos y en los casos donde se pasaban múltiples parámetros relacionados cambiar para recibir un objeto o esquema en lugar de múltiples parámetros individuales.

### Ventaja
Se mejora la mantenibilidad, claridad y escalabilidad del código, reduciendo el número de argumentos y facilitando las pruebas unitarias.

---

## Refactorización 4: Reubicación de imports fuera de bloques de ejecución

### Contexto
Pylint identifico advertencias del tipo C0415 de módulos donde las importaciones se encontraban dentro de funciones o condicionales

### Motivo
Las importaciones dentro de bloques o funciones pueden dificultar la lectura y generar errores circulares o de dependencia si se ejecutan en contextos inesperados.

### Solución
Se reubican las sentencias import al inicio del archivo, siguiendo las convenciones de Python.

### Ventaja
El código ahora tiene un flujo más claro, facilita la lectura y evita posibles problemas de importación cíclica o sobrecarga en tiempo de ejecución.

---
