# Propuesta: medición contextual de eficiencia

## Qué cambiaría

Agregar dos controles en Configuración:

1. **Observar ritmo y complejidad:** apagado inicialmente. Al activarlo, reúne evidencia para establecer una línea base individual, sin mostrar una calificación mientras recopila datos.
2. **Mostrar eficiencia:** permanece apagado hasta que haya suficiente historial comparable. Cuando lo haya, Basilick avisa a gerencia, que decide explícitamente si lo activa.

## Cómo se interpretaría

La comparación tomaría en cuenta el tipo y la complejidad de las tareas, los cambios de alcance, las dependencias y los bloqueos. Una baja de ritmo ante mayor complejidad no reduciría por sí sola la medición. Una baja sostenida frente a tareas comparables, sin bloqueos o cambios de alcance registrados, podría reflejar una disminución. Con pocos datos o causas inciertas, se indicaría que la evidencia es insuficiente, sin asignar una valoración negativa.

Cada resultado mostraría su evidencia, período y factores considerados. No mediría actividad de teclado o tiempo frente a la pantalla, no compararía empleados entre sí y no iniciaría acciones disciplinarias. La persona podría corregir bloqueos o complejidad registrados.

## Decisiones pendientes

Acordar qué cantidad y período de datos bastan para avisar que la línea base está lista, y quién puede ver la medición. **Estimación preliminar:** 1–2 jornadas de implementación después de definir esas decisiones; habría que validarla frente a la arquitectura existente.

La propuesta no autoriza implementar la función; eso quedaría sujeto a la decisión de sinaloa10.
