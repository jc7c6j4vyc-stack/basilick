# Propuesta: generar un reporte completo para el cliente

Autor: `4radM`
Estado: pendiente de revisión por `sinaloa10`

## Problema

Cuando el cliente pregunta cómo va su encargo, gerencia y el equipo
tienen que reunir los avances, revisar las fechas y redactar una
actualización. Basilick ya concentra buena parte de esa información.

## Propuesta

Agregar el botón **Generar reporte para cliente** en la vista del proyecto.
Un clic genera una vista previa y un único documento descargable. El
documento empieza con un resumen visual y continúa con el detalle.

- **Resumen visual.** Avance, entregas completadas, siguiente paso, fecha
  comprometida, riesgo principal y acción solicitada al cliente, si aplica.
- **Detalle del proyecto.** Estado por fase y entregable, próximos hitos,
  cambios desde el corte anterior cuando exista, dependencias, impacto en
  fechas y evidencia autorizada para compartir. Si existe un pronóstico
  respaldado, mostrar su rango junto a la fecha comprometida.

## Fuente y reglas del reporte

- Usar un solo corte de `proyecto.json` y `estado/analisis.json` para
  ambas secciones. Mostrar la hora de consulta y la del último análisis.
- Si existen avances posteriores al análisis, indicar que los riesgos
  corresponden al último análisis disponible hasta que el motor se actualice.
- Tomar cifras, estados y fechas de los datos del proyecto. Si se incluye
  un porcentaje, indicar cómo se calculó. Usar super intelligence para
  redactar la explicación con información autorizada para el cliente.
- Permitir revisar y descargar el documento completo en PDF. Reservar
  las conversaciones internas, los enlaces privados y los indicadores
  individuales para el equipo. Cualquier envío futuro requiere confirmar
  el destinatario y la versión del documento.

## Ejemplo para la Tiendita Doña Lupe

El resumen indica que la integración del pago sigue pendiente y que
depende del servicio de pedidos. El detalle explica qué pruebas quedan,
qué hito se ve afectado y cuál es la fecha comprometida.

## Criterio de aceptación

Un clic produce un solo PDF con resumen y detalle. Los estados y fechas
coinciden en ambas secciones, el corte de datos queda visible y el
documento contiene únicamente información autorizada para el cliente.

## Prioridad

Implementar después de verificar el ciclo de reporte, análisis, aviso
y actualización del dashboard.
