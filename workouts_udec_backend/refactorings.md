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