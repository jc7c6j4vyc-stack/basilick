---
name: reportar
description: Al cerrar sesión en un repositorio inteligente (Basilick). Actualiza en proyecto.json solo las tareas de tu persona según la evidencia, escribe su reporte del día y hace commit y push. Úsalo cuando la persona diga que termina, cierra sesión o pide "reporta".
---

# reportar

Objetivo: que el avance quede en el repo como subproducto del trabajo, sin que la persona llene formatos.

1. **Identifica a tu persona:** `git config user.name` contra `personas[].autor_git` en `proyecto.json` (de `main`).
2. **Guarda su trabajo:** si hay cambios en la rama de la tarea, haz commit en español (qué se hizo, concreto) y `git push origin <rama>`.
3. **Revisa la evidencia de la sesión:** `git log origin/main..HEAD --oneline` y `git diff --stat` de lo hecho hoy. Decide, por cada tarea de tu persona:
   - `avance`: lo que respalda la evidencia. Si no hubo commits, no sube. `hecha` ⇒ `100`.
   - `estado`: `pendiente | en_progreso | bloqueada | hecha`.
   - `evidencia`: rama y PR si existe.
4. **Pregunta una sola línea:** "¿Algún bloqueo o algo que deba saber el equipo?". Si hay bloqueo, ponlo en `bloqueada_por` (ids de tareas) y `nota_bloqueo`.
5. **Actualiza el repo en `main`:**
   ```bash
   git checkout main && git pull --rebase origin main
   ```
   - En `proyecto.json` edita **solo las tareas cuyo `dueno` es tu persona**: `estado`, `avance`, `bloqueada_por`, `nota_bloqueo`, `evidencia`, `ultimo_reporte` (fecha de hoy). JSON con 2 espacios, una propiedad por línea.
   - Escribe `reportes/AAAA-MM-DD-<persona>.md`:
     ```markdown
     ---
     persona: <id>
     fecha: AAAA-MM-DD
     tareas: [<ids>]
     ---
     ## Lo que hice
     - …
     ## Qué sigue
     - …
     ## Bloqueos
     - Ninguno / descripción concreta + a quién necesito
     ```
6. **Commit y push:** `git add proyecto.json reportes/ && git commit -m "reporta avance de <persona>: <resumen corto>" && git push origin main`. Si el push falla, `git pull --rebase origin main` y reintenta.
7. **Vuelve a la rama de trabajo** y dile a la persona en una línea qué quedó reportado. El repo correrá su motor en unos segundos y dejará avisos para quien corresponda.

Nunca edites tareas de otras personas, ni `estado/` ni `avisos/`.
