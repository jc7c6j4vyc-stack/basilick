# Basilick como producto: una estructura organizacional con SI, empaquetada

_Borrador para Omar · 28-nov-2026, 3:45 pm (hora de Chihuahua). No se subió nada al repo._

## 0. Resumen en 5 líneas
- **Qué se vende:** una **estructura organizacional**, no una herramienta suelta. Cada empleado trabaja con su propio agente y su código sobre el GitHub (o Forgejo) de la empresa; las reglas viven en un `CLAUDE.md`/`AGENTS.md`; y encima hay un **dashboard para el gerente que predice**: cuánto falta, a qué velocidad van, la probabilidad de cumplir la fecha y qué necesita el proyecto.
- **Objetivo:** **prevenir** el atraso, no explicarlo cuando ya pasó.
- **Instalación:** 3 pasos: usar la plantilla, correr `basilick init` y conectar el dashboard (en la nube o con `docker compose up`).
- **Precio sugerido:** núcleo abierto y gratis; el dashboard predictivo hosted cobrado por desarrollador al mes, por debajo de Swarmia y LinearB (ver §6).
- **Antes de las 7 pm:** la tarjeta "Probabilidad de entrega a tiempo" (Monte Carlo, código listo en `paquete/prediccion/`), un README de "úsalo en tu equipo" y una slide. Todo pasa por PR que aprueba sinaloa10.

---

## 1. Lo que vi en el repo (solo lectura)
Repo [jc7c6j4vyc-stack/basilick](https://github.com/jc7c6j4vyc-stack/basilick), **público**. Hay 2 ramas (`main`, `a/dashboard`), 1 PR abierto (#1, "Dashboard: panel de la SI, señales, análisis y respaldo demo", de `a/dashboard`, esperando la aprobación de sinaloa10), 0 issues y 3 commits en `main` (CLAUDE.md y la confirmación de roles; dos de ellos llevan coautoría "Claude Opus 5.5"). En `main` solo existe `CLAUDE.md`, de 459 líneas.

**El método (esto es lo que se empaqueta):**
1. **Un archivo de contexto compartido** (`CLAUDE.md`). Toda sesión de SI lo lee antes de actuar y avisa si algo choca con lo que le piden.
2. **Confirmar el rol como primera acción.** La SI pregunta quién eres, te muestra el rol propuesto, actualiza la tabla del §10 y hace un commit solo de ese cambio.
3. **Un alineador del producto** (sinaloa10, §10.1). Solo él cambia el enfoque, las prioridades, los contratos o el stack. Hay una lista explícita de qué cuenta como "cambio de producto". Si otra persona lo pide, su SI **no lo implementa**: le redacta una propuesta corta.
4. **Ramas por persona** (`<persona>/<tema>`). Todo entra a `main` por PR que aprueba el alineador; si no responde en 15 min y el PR no cambia el producto, el autor hace el merge y le avisa.
5. **Prioridades en orden estricto con hitos por hora.** Si un hito se pasa, se recorta la prioridad más baja.
6. **Contratos cerrados temprano:** `proyecto.json` (fases, personas, tareas, evidencia por rama y PR), reportes en `reportes/AAAA-MM-DD-<persona>.md` y la salida JSON de la SI.
7. **Skill `reportar`:** al cerrar la sesión, la SI de cada quien actualiza solo sus tareas, calcula el avance a partir de la evidencia y hace commit y push. Nadie llena formatos.
8. **Dashboard:** señales objetivas sin SI (`senales.ts`) más la interpretación de la SI (reporte contra evidencia, quién bloquea a quién, riesgo por fase, quién necesita ayuda), y avisa primero a la persona y después a gerencia.
9. **Reglas duras:** decir "SI" o "Super Intelligence", nunca otra sigla (R2); no subir secretos; entrega a las 7:00 pm, con meta interna de 6:45.

**Reparto humanos ↔ agentes:** cada humano tiene un rol (líder/alineador, A = Omar con el dashboard, B = 4radM con el repo demo y `reportar`) y trabaja con **su propia sesión de SI**. Las SI se coordinan **solo a través del repo**: leen el mismo `CLAUDE.md`, escriben en sus propias ramas y se integran por PR.

**Choque a tener en cuenta:** el §2 dice "hoy solo construimos lo mínimo para que el demo funcione, no el framework completo", y el §10.1 trata como cambio de producto cualquier función nueva o infraestructura extra (base de datos, otro proveedor). Por eso **la predicción, el empaquetado y el self-hosted necesitan el sí de sinaloa10**.

---

## 2. El núcleo: dashboard del gerente que PREDICE
### 2.1 Modelo predictivo
| Pieza | Qué hace | Referencia |
|---|---|---|
| **Monte Carlo sobre el throughput** | Toma los ítems cerrados por día o semana (issues y PR mergeados) de las últimas N semanas, simula miles de futuros remuestreando esa historia hasta terminar lo que falta, y da la distribución de fechas: P50, P85 y P95. | Daniel Vacanti, *When Will It Be Done?* ([Leanpub](https://leanpub.com/whenwillitbedone)); Troy Magennis, [Focused Objective](https://www.focusedobjective.com/), con hojas de cálculo gratis de forecasting en [FocusedObjective.Resources](https://github.com/FocusedObjective/FocusedObjective.Resources) |
| **Probabilidad de cumplir la fecha** | El % de simulaciones que terminan en o antes de la `fecha_limite` de la fase o del proyecto. Es **el** número del gerente. | Ídem |
| **Burn-up con banda de confianza** | Una línea de lo hecho y otra del alcance total; hacia adelante, un abanico P50–P95 sacado de las simulaciones. Si la línea del alcance sube, se ve el scope creep. | Vacanti, *Actionable Agile Metrics for Predictability* ([Leanpub](https://leanpub.com/actionableagilemetrics)); [ActionableAgile](https://actionableagile.com/) (herramienta comercial con Monte Carlo) |
| **Velocidad (momentum)** | Throughput de las últimas 2 semanas contra las 2 anteriores: si acelera, se mantiene o frena. | Concepto de flujo: [ProKanban](https://www.prokanban.org/) |
| **Cuánto falta** | Los ítems abiertos del alcance (tareas en `proyecto.json` o issues del milestone). | — |

**Principio (Vacanti/Magennis):** se pronostica con el throughput real, no con estimaciones en puntos, y siempre se da como probabilidad, nunca como fecha única. *A VERIFICAR: la redacción exacta de cada autor; este resumen es mío.*

### 2.2 Señales tempranas (prevenir, no corregir)
| Señal | Regla inicial (ajustable) | Datos de la API de GitHub |
|---|---|---|
| **PR estancado** | PR abierto con más de 48 h sin review ni commit | `GET /repos/{o}/{r}/pulls?state=open` (`created_at`, `updated_at`) + `GET /pulls/{n}/reviews` + `GET /pulls/{n}/commits` ([docs](https://docs.github.com/en/rest/pulls/pulls)) |
| **Ciclo creciente** | La mediana de días entre abrir y mergear un PR sube semana a semana | `GET /pulls?state=closed` (`created_at`, `merged_at`) |
| **Scope creep** | Crece el número de issues o tareas del alcance después de arrancar la fase | `GET /issues?milestone=…&state=all` (`created_at`), o la historia de `proyecto.json` vía `GET /commits?path=proyecto.json` |
| **Bus factor** | Más del 70% de los commits recientes de un área vienen de una sola persona | `GET /commits?sha=<rama>&since=…` (autor) o `GET /stats/contributors` ([docs](https://docs.github.com/en/rest/metrics/statistics)) |
| **Momentum de commits** | Commits por día de cada persona y rama; X días sin commit con avance reportado alto = incongruencia | `GET /commits?sha=<rama>`, `GET /stats/commit_activity` |
| **Bloqueos** | Una tarea con `bloqueada_por` apunta a una tarea vencida o sin movimiento | `proyecto.json` vía `GET /contents/proyecto.json` |
| **Reporte vs evidencia** | `avance` alto sin commits ni PR | `proyecto.json` + commits por rama (ya está en Basilick) |
| **Throughput** | Ítems cerrados por día o semana | `GET /issues?state=closed&since=…` (`closed_at`), `GET /pulls?state=closed` (`merged_at`) |

Las reglas numéricas (48 h, 70%) son **mi propuesta**, no un estándar: A VERIFICAR o calibrar con los datos del equipo.

### 2.3 Mockup de la vista del gerente
```
┌──────────────────────────────────────────────────────────────────────────┐
│ App de pedidos — Tiendita Doña Lupe          Fase 2: Construcción         │
│                                                                          │
│  PROBABILIDAD DE ENTREGA A TIEMPO (4-dic)        ███████░░░░░░░░  16%    │
│  P50: 8-dic · P85: 12-dic · P95: 16-dic     Falta: 5 tareas · 0.5/día ↓  │
│  "A este ritmo la fase 2 no llega. Lo que más mueve la probabilidad:     │
│   destrabar la API de pedidos de Luis (bloquea 2 tareas)."  — SI         │
├──────────────────────────────────────────────────────────────────────────┤
│ BURN-UP                                                                   │
│  tareas                                       ....::::  ← banda P50–P95  │
│   10 ┤──────────────── alcance ──────────┬─────                           │
│    5 ┤        ____/‾‾‾‾  hecho           │  4-dic                         │
│    0 └──────────────────────────────────────── días                       │
├──────────────────────────────────────────────────────────────────────────┤
│ SEÑALES TEMPRANAS                                                         │
│  ⚠ PR estancado: ninguno abierto en ana/checkout (80% reportado, 4 días) │
│  ⚠ Bloqueo: Luis → Ana (pago UI), Carla (fotos) · API vencida 26-nov     │
│  ↗ Scope: +0 tareas esta semana        ⚠ Bus factor: backend = solo Luis │
│  ✓ Carla: commits diarios, PR #4 abierto, avance congruente              │
├──────────────────────────────────────────────────────────────────────────┤
│ QUÉ NECESITA EL PROYECTO (en orden)                                       │
│  1. Avisar a Luis (ya) → si en 24 h no se mueve, a gerencia               │
│  2. Pedir a Ana un PR borrador del checkout para ver evidencia            │
│  3. Segunda persona en backend (bus factor)                               │
└──────────────────────────────────────────────────────────────────────────┘
```
(Las cifras del mockup salen de la prueba de `prediccion.ts` con datos de ejemplo, no del repo demo real.)

### 2.4 Qué meter en Basilick ANTES de las 7 pm
**Recomendación: una sola tarjeta, "Probabilidad de entrega a tiempo", hecha con el código ya escrito.**
- `paquete/prediccion/prediccion.ts`: Monte Carlo con semilla fija, sin dependencias. La probé con datos de ejemplo (14 días de historial, 5 tareas restantes, fecha límite 4-dic): **16%**, P50 8-dic, P85 12-dic. La seed fija hace que la demo muestre siempre el mismo número.
- **Entrada:** `throughputDesdeFechas()` con las fechas de los PR mergeados o de las tareas `hecha` del repo demo, más las tareas abiertas de la fase y su `fecha_limite`.
- **Dónde va:** una tarjeta arriba del panel de la SI o junto a "riesgo por fase". La SI ya dice "la fase 2 no llega"; la tarjeta le pone el **número**.
- **Costo estimado:** 30–45 min para A (Omar/python), dentro de `lib/senales.ts` o como `lib/prediccion.ts`. Es una señal sin SI, igual que las otras.
- **Riesgo:** el repo demo tiene poco historial (unos cuantos días de commits fechados). Con menos de 10 días, la función devuelve una advertencia; en la demo se dice "con datos simulados".
- **Esto cambia el producto** (es una función que no está en el §5), así que **lo aprueba sinaloa10**. Si no hay tiempo, no se mete y queda como slide o mockup.

---

## 3. El producto empaquetado
### 3.1 Qué se entrega
| Pieza | Qué es | Estado |
|---|---|---|
| **Plantilla de organización** | Repo plantilla con `CLAUDE.md` parametrizable (roles, alineador, ramas por persona, PR, hitos, reglas duras, bitácora), `AGENTS.md` que apunta a él, `proyecto.json` vacío, skill `reportar` y `.env.example` | Borrador en `paquete/plantilla/` |
| **Onboarding (`basilick init`)** | Un asistente que pregunta el proyecto, la meta, las fechas, las fases, las personas y su usuario de git, los roles y quién es el alineador, y genera `CLAUDE.md` y `proyecto.json` | A CONSTRUIR |
| **Action de análisis** | Workflow que corre señales, Monte Carlo y SI en cada push o PR y cada mañana; publica el JSON y un issue "Estado del proyecto" | Esquema en `paquete/plantilla/.github/workflows/basilick-analisis.yml` |
| **Dashboard predictivo** | Basilick + la tarjeta de probabilidad + burn-up + señales tempranas | Basilick en el PR #1; lo predictivo, A CONSTRUIR |
| **Self-hosted** | Un `docker compose` con Forgejo, runner, Postgres, Ollama y el dashboard | Borrador en `paquete/selfhosted/` |

### 3.2 Instalación (3 pasos)
1. **"Use this template"** en GitHub ([cómo funcionan los template repos](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository)), o `npx create-basilick` (A CONSTRUIR, al estilo de los `create-xxx`).
2. **`npx basilick init`**: el asistente genera `CLAUDE.md` y `proyecto.json`.
3. **Conectar el dashboard:** Vercel, o `docker compose up -d` en self-hosted. Más adelante, una **GitHub App** en el [Marketplace](https://docs.github.com/en/apps/github-marketplace/github-marketplace-overview/about-github-marketplace-for-apps), que admite Apps y Actions, reemplaza el token manual.

### 3.3 Por qué la plantilla funciona con cualquier agente
- **AGENTS.md** es un formato abierto para instrucciones de agentes ([agents.md](https://agents.md/), repo con licencia MIT: [agentsmd/agents.md](https://github.com/agentsmd/agents.md)).
- **Claude Code** lee `CLAUDE.md`, organiza reglas en `.claude/rules/`, documenta cuándo lee `AGENTS.md`, y su `/init` incorpora las reglas de Cursor (`.cursor/rules/`) y de Copilot ([docs de memoria](https://code.claude.com/docs/en/memory)). También corre en CI: hay docs de [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions).
- **Cursor:** las reglas van en `.cursor/rules/` ([docs](https://docs.cursor.com/context/rules)).
- **Conclusión:** la plantilla trae `CLAUDE.md` como fuente y `AGENTS.md` como puntero, así que sirve para Claude Code, Cursor, Codex, OpenHands, etc.

### 3.4 Para quién primero y cómo extenderlo
- **Primero:** equipos de software de 3 a 30 personas que ya usan agentes de código (como Bambú Code).
- **Después:** cualquier equipo con evidencia digital, porque cambia la evidencia y no el método (la frase del §2 del CLAUDE.md). Agencias: entregables al cliente; obras: fotos del avance; despachos: documentos. Para esos se agregan "fuentes" además de GitHub (Drive, Sheets, carpeta de fotos): A CONSTRUIR.

---

## 4. Versión open source y self-hosted
| Capa | Pieza | Licencia (verificada hoy) | URL |
|---|---|---|---|
| Git + PR + CI | **Forgejo** (recomendado) | GPL-3.0 (archivo LICENSE del repo) | https://codeberg.org/forgejo/forgejo · https://forgejo.org/ |
| Git (alternativa) | **Gitea** | MIT | https://github.com/go-gitea/gitea |
| CI compatible | Forgejo Actions / Gitea Actions: "similar and mostly compatible to GitHub Actions" (docs de Gitea) | — | https://forgejo.org/docs/latest/user/actions/overview/ · https://docs.gitea.com/usage/actions/overview |
| Modelo local (1 servidor) | **Ollama** | MIT | https://github.com/ollama/ollama |
| Modelo en producción (muchos usuarios) | **vLLM** | Apache-2.0 | https://github.com/vllm-project/vllm |
| Pesos del modelo | **Qwen3** (p. ej. Qwen3-32B) | Apache-2.0 ("All our open-weight models are licensed under Apache 2.0") | https://github.com/QwenLM/Qwen3 · https://huggingface.co/Qwen/Qwen3-32B |
| Pesos (alternativa) | **DeepSeek-R1** | MIT | https://github.com/deepseek-ai/DeepSeek-R1 |
| Pesos (ojo) | **Llama**: licencia comunitaria propia, no es una licencia OSI. **No** sirve para decir "100% código abierto" | GitHub no la clasifica (NOASSERTION); A VERIFICAR los términos | https://github.com/meta-llama/llama-models |
| Agentes | **OpenHands** (agente de código por persona) | MIT (según GitHub; A VERIFICAR si hay carpetas con otra licencia) | https://github.com/OpenHands/OpenHands |
| Orquestación | **LangGraph** | MIT | https://github.com/langchain-ai/langgraph |
| Orquestación (alt.) | **CrewAI** | MIT | https://github.com/crewAIInc/crewAI |
| Dashboard | **Next.js** self-hosted (`next start` o Docker) | MIT | https://github.com/vercel/next.js |
| Base de datos | **PostgreSQL** | PostgreSQL License (permisiva) | https://www.postgresql.org/about/licence/ |

**Arquitectura self-hosted:** cada empleado usa OpenHands, o su agente preferido, apuntando a Ollama o vLLM con Qwen3. Todos trabajan sobre el Forgejo de la empresa. El runner de Forgejo corre `basilick-analisis.yml`. El dashboard lee la API de Forgejo, guarda el historial de análisis y throughput en Postgres (lo necesita el Monte Carlo) y llama al modelo por API compatible con OpenAI.

**Instalación:** un `docker compose up -d` (borrador en `paquete/selfhosted/docker-compose.yml`, **no probado**) y después `ollama pull qwen3:32b`.

**Trabajo de código para lograrlo (A CONSTRUIR):**
1. `lib/fuentes/forgejo.ts`: la API de Forgejo/Gitea no es Octokit.
2. `lib/si.ts` con un proveedor compatible con OpenAI (Ollama/vLLM) además de Anthropic. Los modelos locales pueden fallar más con salidas JSON estrictas, así que hay que validar el esquema: A VERIFICAR la calidad con Qwen3.
3. Persistencia en Postgres.

**Hardware (GPU):**
- **Renta, con fuente** ([RunPod pricing](https://www.runpod.io/pricing), consultado hoy, en USD/hora): RTX A6000 48 GB **$0.69**, L40S 48 GB **$1.09**, A100 80 GB **$2.09–2.19**, H100 80 GB **$2.89–4.39**.
- **Cuánta VRAM pide Qwen3-32B:** A VERIFICAR. Mi estimación es de unos 20–24 GB cuantizado a 4 bits, así que cabría en una GPU de 24 GB o en una de 48 GB con margen.
- **Compra de una GPU de 24–32 GB (RTX 4090/5090):** A VERIFICAR. La página de NVIDIA no mostró el precio en la descarga.
- **Equipo chico (≤ 10 personas):** un servidor con 1 GPU de 48 GB parece suficiente con Ollama. A VERIFICAR con pruebas de carga.

---

## 5. Competencia y referencias de empaquetado (con precio publicado)
| Producto | Qué es | Precio publicado (consultado hoy, USD) | URL |
|---|---|---|---|
| **Swarmia** | Métricas de ingeniería | Gratis hasta 9 devs; Standard $45 y Enterprise $55 por dev al mes (anual); módulos desde $5 | https://www.swarmia.com/pricing/ |
| **LinearB** | Métricas y flujos de ingeniería | $29 y $59 por usuario al mes (anual) | https://linearb.io/pricing |
| **CodeRabbit** | Revisión de PR con agentes | $24 / $48 / $72 por usuario al mes (anual); $0.40 por minuto de agente | https://www.coderabbit.ai/pricing |
| **Devin** | Agente de código | Free $0, Pro $20, Max $200, Teams $80 al mes | https://devin.ai/pricing |
| **Factory** | Agentes de desarrollo | $0 (con inferencia propia), $20, $100 o $200 por persona; equipo $60/mes + $40 por persona | https://factory.ai/pricing |
| **Linear** | Gestión de issues con agentes | Free; Basic $10; Business $16 por usuario al mes (anual) | https://linear.app/pricing |
| **GitHub** | Repos | Team $4 y Enterprise $21 por usuario al mes | https://github.com/pricing |
| **GitLab** (ejemplo de *open core*) | Free / Premium $29 por usuario al mes (anual) / Ultimate a cotizar | https://about.gitlab.com/pricing/ |
| **Sweep** | Antes era un bot de PR en GitHub | GitHub no clasifica la licencia; el estado actual del producto está A VERIFICAR | https://github.com/sweepai/sweep |
| **ActionableAgile** | Monte Carlo y métricas de flujo (la referencia del modelo predictivo) | A VERIFICAR | https://actionableagile.com/ |

**Hueco que nadie llena:** Swarmia y LinearB **miden** el pasado, y Devin, Factory y CodeRabbit **hacen** el trabajo. Ninguno de esta lista vende **la estructura del equipo**: reglas para cada agente por persona, alineador, `reportar` y una predicción con probabilidad para el gerente, todo junto y self-hosteable. Esto es mi lectura de sus páginas; A VERIFICAR a fondo.

---

## 6. Modelo de venta
| Capa | Qué incluye | Precio sugerido (mi propuesta, no benchmark) |
|---|---|---|
| **Open source (gratis)** | Plantilla, `basilick init`, skill `reportar`, Action, dashboard básico, docker compose | $0, con licencia MIT o Apache-2.0 para la plantilla y el dashboard. Ojo: Forgejo es GPL, pero se usa como servicio aparte y no se modifica; A VERIFICAR con un abogado si se redistribuye |
| **Open core: Pro self-hosted** | Dashboard predictivo completo (Monte Carlo, burn-up, señales tempranas, historial), varios proyectos, SSO | ~$15–20 por dev al mes: por debajo de LinearB ($29) y Swarmia ($45) |
| **Hosted (SaaS)** | Lo mismo sin servidores, con GitHub App | ~$20–25 por dev al mes; gratis hasta 5 devs, como Swarmia hasta 9 |
| **Soporte e implementación** | Instalación en el servidor del cliente, onboarding del equipo, calibración del modelo, GPU | Proyecto cerrado más una póliza anual: A VERIFICAR el mercado local en MXN |

Los precios sugeridos **no** tienen fuente: los derivé de los benchmarks de la tabla del §5. Hay que validarlos con 3 a 5 equipos (por ejemplo, Bambú).

---

## 7. Pitch de 30 segundos
> "Hoy éramos tres personas, cada una con su propia SI, construyendo sobre el mismo GitHub. No hubo juntas de estatus: la SI de cada quien reportaba sola y el dashboard no solo nos dice cómo vamos, **predice**: qué tanto falta, a qué velocidad vamos y qué probabilidad hay de llegar a la fecha, igual que un modelo predice un partido. Así el gerente **previene** el atraso en vez de descubrirlo tarde. Eso que nos funcionó lo empaquetamos como una estructura para cualquier equipo: se instala en tres pasos, corre en la nube o en tu propio servidor con código abierto, y mañana sirve igual para una agencia o una obra: cambia la evidencia, no el método."

(Versión corta del archivo: `paquete/pitch.md`. Revisar la regla R2: se dice "SI" o "Super Intelligence", nunca otra sigla.)

---

## 8. Qué tendría que aprobar sinaloa10 / hacer python
1. **Aprobar (o no) la tarjeta "Probabilidad de entrega a tiempo"** antes de las 7 pm. Es una función nueva y cambia el producto según el §10.1. Si la aprueba, python la mete en `a/dashboard` (o en otra rama `a/prediccion`) usando `paquete/prediccion/prediccion.ts`. Costo estimado: 30–45 min. Requiere que el repo demo de B tenga fechas de cierre (PR mergeados o tareas `hecha`).
2. **Aprobar una carpeta `paquete/` o `plantilla/`** en el repo y una sección del README "Úsalo en tu equipo". Toca el README, que es de B, y es material de entrega.
3. **Decidir si la frase del pitch cambia** para incluir "predice". El §2 dice que la frase va "tal cual" y que el pitch gira alrededor de las 4 interpretaciones; cambiarlo es decisión de sinaloa10.
4. **El self-hosted (Forgejo, Ollama, Postgres) es para después del hackathon.** Viola "sin base de datos" y "sin otro proveedor" del §6 y el §13, así que hoy solo va como slide.
5. python **no** debe subir nada de esto sin el PR aprobado. Nada se ha subido.

## 9. A VERIFICAR
1. VRAM real de Qwen3-32B cuantizado y la calidad de su salida JSON frente a Claude.
2. Precio de compra de una GPU (RTX 4090/5090, A6000) en MXN.
3. Etiquetas de imagen de Forgejo y del runner en el compose; registro del runner.
4. La licencia de OpenHands carpeta por carpeta (¿hay un directorio enterprise con otra licencia?).
5. Los términos de la licencia de Llama (no OSI).
6. Las implicaciones GPL de distribuir Forgejo dentro de un paquete comercial.
7. El estado actual de Sweep y el precio de ActionableAgile.
8. La redacción exacta de los métodos de Vacanti y Magennis (los resumí yo).
9. Los umbrales de las señales tempranas (48 h, 70%) y la calibración del Monte Carlo con poco historial.
10. Los precios sugeridos en el §6 y la disposición a pagar en México.
11. Que el repo demo de B (`tiendita-demo`) tenga suficientes fechas de cierre para el Monte Carlo; hoy no lo revisé porque no está enlazado en `main`.
12. Que "ningún competidor vende la estructura completa" (lectura rápida de páginas de precios).
