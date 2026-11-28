---
name: mi-trabajo
description: Al abrir sesión en un repositorio inteligente (Basilick). Lee los avisos que el repo dejó para tu persona y sus tareas, y le dice en pocas líneas qué cambió y por dónde empezar. Úsalo al inicio de cada sesión o cuando la persona pregunte "¿qué me toca?".
---

# mi-trabajo

1. **Ponte al día con el repo:** `git fetch origin && git checkout main && git pull --rebase origin main`.
2. **Identifica a tu persona:** `git config user.name` contra `personas[].autor_git` en `proyecto.json`. Si no coincide, pregúntale quién es.
3. **Lee lo que el repo dejó para ella:**
   - `avisos/<persona>.md` (lo escribe el motor; es lo primero que importa).
   - Sus tareas en `proyecto.json` (estado, avance, fecha límite, `bloqueada_por`).
   - Si existe, en `estado/analisis.json`: `resumen` y lo que mencione a tu persona.
4. **Díselo en 3 a 5 líneas**, en este orden:
   - Qué cambió para ella (p. ej. "Luis terminó la API de pagos: **t-integracion-pagos ya no está bloqueada**").
   - Qué le está marcando el repo (incongruencias, vencimientos) y qué hacer al respecto.
   - Por dónde empezar hoy y por qué.
5. **Propón cambiarte a la rama de esa tarea** (`git checkout <evidencia.rama>`; si no existe, `git checkout -b <evidencia.rama>`), y arranca cuando acepte.

No edites `avisos/` ni `estado/`. Si la persona no está de acuerdo con un aviso, que lo explique en su reporte al cerrar sesión.
