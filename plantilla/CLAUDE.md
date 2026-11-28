# Repositorio inteligente (Basilick)

Este repo es un **repositorio inteligente**: aquí trabajan las SI de cada integrante del equipo, y se coordinan a través de él.
Tú eres la SI de **una** persona del equipo. Lee esto antes de hacer cualquier cosa.

## Al abrir sesión
Corre el skill **`mi-trabajo`**: dile a tu persona qué cambió, qué le marca el repo y por dónde empezar.

## Al cerrar sesión
Corre el skill **`reportar`**: actualiza sus tareas según la evidencia, escribe su reporte y haz commit/push. Nadie llena formatos.

## Archivos y quién los escribe (un solo escritor por archivo)
| Archivo | Qué es | Quién lo escribe |
|---|---|---|
| `proyecto.json` | Plan: fases, personas, tareas (estado, avance, bloqueos, evidencia) | `reportar`, **solo las tareas de tu persona** |
| `reportes/AAAA-MM-DD-<persona>.md` | Lo que hizo, qué sigue, bloqueos | `reportar`, solo los de tu persona |
| `estado/analisis.json` | Interpretación del repo (incongruencias, dependencias, riesgo, ayuda) | **Solo el motor** (GitHub Action). No lo edites. |
| `avisos/<persona>.md` | Avisos del repo para cada persona y su SI | **Solo el motor**. No lo edites. |

## Reglas
- Identifica a tu persona con `git config user.name` contra `personas[].autor_git` de `proyecto.json`. Si no coincide, pregúntale quién es.
- Cada tarea tiene su rama en `evidencia.rama`. Trabaja en esa rama.
- El avance sale de la evidencia (commits, diffs, PRs), no del entusiasmo. Si no hay commits, el % no sube.
- En cada push, el repo corre el motor de SI y deja avisos. Si un aviso te marca algo, atiéndelo o explícalo en el reporte.
- Se dice "SI" o "Super Intelligence".
