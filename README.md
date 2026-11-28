# Basilick

Basilick es un repositorio inteligente donde cada desarrollador trabaja
con su propia sesión de Super Intelligence y se coordina con el resto
del equipo a través de GitHub. El dashboard es la ventana de gerencia.

## El problema

Los avances se pierden entre chats, repositorios y hojas. Cuando una tarea
se retrasa, cuesta saber qué evidencia respalda su avance, qué entregas
dependen de ella y quién puede ayudar. Basilick reúne el plan, los reportes,
la evidencia y los avisos en el repositorio del proyecto.

## Arquitectura

```mermaid
flowchart LR
    A["Super Intelligence de cada desarrollador"] --> B["reportar"]
    B -->|"commit y push"| C["Repositorio del proyecto"]
    C --> D["GitHub Action"]
    D --> E["Motor de Super Intelligence con herramientas"]
    E --> F["estado/analisis.json"]
    E --> G["avisos por persona"]
    G --> H["mi-trabajo de cada desarrollador"]
    F --> I["Ventana de gerencia en Vercel"]
```

El motor cruza los reportes con commits, diffs y pull requests. Deja
evidencia de lo que revisó, identifica dependencias y riesgos por fase,
y escribe avisos para las personas que pueden actuar.

## Cómo trabaja el equipo

1. Al abrir su sesión, cada desarrollador ejecuta `mi-trabajo` para
   leer sus tareas y avisos y saber por dónde empezar.
2. Trabaja en la rama de su tarea. Al cerrar, `reportar` actualiza sus
   tareas según la evidencia, registra bloqueos y publica el reporte.
3. La Action ejecuta el motor tras el push y publica el análisis y los
   avisos en el repositorio. La siguiente sesión lee los avisos nuevos.
4. El líder técnico mantiene los acuerdos del proyecto y revisa los
   pull requests. Gerencia consulta el estado, la evidencia y a quién
   conviene apoyar desde el dashboard.

## Demo

Mezquite Software desarrolla el sprint **Pagos y facturación del portal
de clientes** para Ruta Norte Logística. Cuando Luis termina la API de
pagos y ejecuta `reportar`, el motor puede avisarle a Ana que ya puede
conectar el formulario de pago. Gerencia ve el cambio en el dashboard.

- [Dashboard en vivo](https://basilick.vercel.app/)
- [Repositorio demo](https://github.com/jc7c6j4vyc-stack/basilick-demo).
- Video de la demo — enlace pendiente.

## Instalar la plantilla

1. Copia el contenido de `plantilla/` a la raíz del repositorio del
   proyecto, incluidos los directorios ocultos.
2. Completa `proyecto.json` con las fases, tareas, responsables, fechas
   y criterios de cierre. Revisa el protocolo incluido en `CLAUDE.md`.
3. En GitHub, guarda `ANTHROPIC_API_KEY` como secreto de Actions del
   repositorio del proyecto. Haz un push y verifica que el workflow
   escriba `estado/analisis.json` y los avisos correspondientes.
4. Para conectar la ventana en Vercel, configura `FUENTE_DATOS=github`,
   `GITHUB_OWNER`, `GITHUB_REPO` y `GITHUB_TOKEN` de lectura para el
   repositorio del proyecto. Guarda las credenciales como secretos.

## Stack

Next.js, TypeScript y Tailwind para la ventana en Vercel. TypeScript,
Octokit y la API de Anthropic para el motor. GitHub Actions ejecuta el
motor y Git conserva el plan, los reportes, el análisis y los avisos.

## Equipo

- `sinaloa10` · liderazgo técnico, alineación del producto y motor.
- Omar Chacón (`jc7c6j4vyc-stack`) · dashboard y despliegue.
- `4radM` · documentación, entrega, chequeo R2 y pruebas de coordinación.
