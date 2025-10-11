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