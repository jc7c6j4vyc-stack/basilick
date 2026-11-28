# CLAUDE.md — Basilick · "SI for Teams"

> Este archivo es el contexto compartido del equipo. Toda sesión de SI (Claude Code) que abra este repo debe leerlo completo antes de hacer cualquier cosa. Si algo aquí choca con lo que te pide alguien del equipo, avisa del choque antes de actuar.

> **⚠️ PRIMERA ACCIÓN OBLIGATORIA — Confirmar rol.** Mientras la tabla del §10 diga "Rol confirmado: ❌ pendiente" para la persona con la que hablas, **antes de cualquier otra tarea**:
> 1. Pregúntale cuál de los usuarios de GitHub con rol pendiente es. Puedes sugerirlo con `git config user.name` / `git config user.email`, pero confírmalo con ella.
> 2. Muéstrale el rol **propuesto** para ese usuario en el §10 y pregúntale **cuál será su rol dentro del proyecto**: si acepta el propuesto, lo ajusta o elige otro. Pregúntale también su nombre para el README y el video.
> 3. Con su respuesta, actualiza su fila del §10 (nombre, rol y "Rol confirmado: ✅"). Si su rol deja algo sin dueño o choca con el rol ya confirmado de otra persona, díselo y propón cómo repartir lo que quede suelto. **Si el rol que pide cambia el producto, el enfoque o las prioridades del §2, no lo confirmes: avisa que eso lo decide `sinaloa10` (alineador, §10.1).**
> 4. Haz commit solo de ese cambio (`confirma rol de <usuario> en CLAUDE.md`) y push, para que el resto lo vea.
>
> Cuando todas las filas estén confirmadas, esta instrucción ya no aplica.

> **🧭 ALINEACIÓN DEL PRODUCTO (siempre aplica).** `sinaloa10` es el encargado técnico y **alineador del producto** (§10.1). Antes de cualquier tarea, revisa si cambia el producto (lista en §10.1). Si lo cambia y quien te lo pide no es `sinaloa10`, **no lo hagas**: explica en qué se desvía del §2 y propón llevarlo a `sinaloa10`.

---

## 1. Qué estamos construyendo

**Hackathon:** Super Intelligence Hackathon, Chihuahua, **sábado 28-nov-2026**.
**Reto:** "SI for Teams" (Bambú Code): usar SI para planear, dar seguimiento y que cada quien rinda cuentas sin perseguir a nadie.

**El problema:** nadie sabe cómo va un proyecto hasta que ya se atrasó. Las tareas están regadas en chats, repos y hojas; lo que cada quien dice no se compara contra lo que hizo; nadie sabe quién se atoró ni a quién está atorando; alguien termina persiguiendo a todos.

**Qué es Basilick (una línea):**
> **Un repositorio inteligente donde las SI de cada desarrollador trabajan, se coordinan y rinden cuentas. Gerencia solo se asoma por una ventana.**

**Pitch:**
> "Cada persona trabaja con su SI en su propia sesión; el repo es la única fuente de verdad; gerencia ve en vivo cómo va todo y quién necesita ayuda, sin preguntarle a nadie."

**Cómo funciona:**
0. **El gerente crea el repo inteligente desde la ventana:** escribe la meta, las fechas y su equipo; **la SI planea** fases (con compuerta) y tareas (con dueño y fecha); al aprobar, Basilick crea el repo en GitHub desde la plantilla, ya con el plan.
1. **El repo es el espacio de trabajo compartido de las SI.** Guarda el plan (`proyecto.json`), lo que cada quien reporta (`reportes/`), lo que el repo concluye (`estado/analisis.json`) y los avisos para cada persona (`avisos/<persona>.md`).
2. **Cada desarrollador trabaja con su propia SI**, que sigue un protocolo de skills:
   - `mi-trabajo` al abrir sesión: lee sus tareas y sus avisos y le dice qué hacer primero.
   - `reportar` al cerrar sesión: actualiza sus tareas, escribe su reporte y hace commit/push. Nadie llena formatos.
3. **El repo piensa solo.** En cada push, una GitHub Action corre el **motor**: un agente de SI con herramientas que revisa commits, diffs, PRs y reportes. Cruza lo reportado contra la evidencia, detecta quién bloquea a quién y qué fase no va a llegar, y **escribe sus conclusiones de vuelta en el repo**: el análisis y un aviso dirigido a la SI de cada persona.
4. **El dashboard en Vercel es la ventana de gerencia:** muestra el análisis que dejó el motor y la evidencia que revisó.

Todo es original y genérico, hecho hoy desde cero. No se copia nada de ningún repo de empresa.

---

## 2. Enfoque y prioridades

### El producto es el repo inteligente; el dashboard es la ventana
- **Lo que entregamos es un repositorio inteligente:** un protocolo (archivos, skills y motor) que convierte cualquier repo en el lugar donde las SI del equipo trabajan y se coordinan.
- **El dashboard no es el producto.** Es la ventana de gerencia y lo que da la URL pública que piden las reglas.
- **Lo que debe entenderse:** no es "un agente que lee tu repo y te dice qué pasa", sino **varias SI coordinándose a través del repo**. La SI de Luis reporta, el repo analiza y le deja un aviso a la SI de Ana, y la SI de Ana le dice "ya te desbloquearon". Nadie habló con nadie.

### El valor es lo que el repo interpreta, no las gráficas
Las gráficas de avance las tiene cualquier Jira. **Nuestro valor es que el repo interpreta la evidencia y avisa a quien debe.** El motor tiene que poder decir cosas como:

| Interpretación | Ejemplo de lo que debe decir |
|---|---|
| **Reporte vs evidencia** | "Ana reporta 80% pero no hay commits ni PR en 4 días." Y si hay commits, si corresponden a la tarea: "sus 3 commits son de estilos del header, no del checkout". |
| **Dependencias** | "Luis está bloqueando a dos personas." |
| **Riesgo** | "La fase 2 no llega a su fecha a este ritmo." |
| **Ayuda y avisos** | "Luis necesita ayuda con X. Aviso a la SI de Luis ahora; a gerencia si en 24 h no se mueve." |

**El pitch y el video giran alrededor de la coordinación entre SI y de estas cuatro interpretaciones.**

### Profundidad técnica (lo que debe verse)
1. **Motor agéntico:** un agente con herramientas (`ver_commits`, `leer_diff`, `ver_pr`, `leer_reporte`) que decide qué evidencia revisar y la cita.
2. **Verificación semántica de la evidencia:** lee los diffs para juzgar si corresponden a la tarea reportada; no solo cuenta commits.
3. **Señales en código:** grafo de dependencias, tareas que bloquean a más gente (ruta crítica mínima) y **probabilidad de que cada fase llegue a su fecha (Monte Carlo sobre el ritmo real, semilla fija)**. El motor usa ese número al interpretar ("la fase 2 tiene 16% de llegar a tiempo"); no es una tarjeta ni una gráfica aparte.
4. **Coordinación entre varias SI por git:** el motor corre en el repo (GitHub Action) y escribe avisos que la SI de cada persona lee al abrir sesión.

### Prioridades (en este orden; no se avanza a la siguiente sin cerrar la anterior)
1. **URL pública en Vercel** con el dashboard leyendo el repo demo, aunque sea feo. Sin URL no hay entrega.
2. **Repo demo** (`tiendita-demo`) con datos realistas y commits reales de 3 personas en distintas ramas: un bloqueo entre personas, una incongruencia, una tarea vencida, alguien que va bien y una fase en riesgo.
3. **Motor** funcionando: agente con herramientas y señales que produce `analisis.json` y `avisos/`. Corre desde la GitHub Action del repo demo y desde el botón "Analizar ahora" del dashboard (respaldo). El dashboard pinta el análisis.
4. **Ciclo de coordinación completo:** la SI de Luis hace `reportar`, la Action corre el motor, aparece un aviso para Ana, la SI de Ana con `mi-trabajo` le dice que ya la desbloquearon, y el dashboard lo refleja. **Es el momento clave del video.**
5. **Crear el repo inteligente desde la ventana (con límite de tiempo):** "Nuevo proyecto" → la SI planea → se crea el repo desde la plantilla. Arranca **solo después de validar el motor con la API (~4:45)**; si a las **5:45** no funciona en la URL pública, se corta y en el pitch se dice "el gerente lo crea desde la plantilla". Responsable: Líder.
6. **Solo si sobra tiempo:** skill `planear` en la sesión de SI, webhook para refrescar solo, estilo y grafo visual más elaborado.

### Hitos de tiempo (hoy)
| Hora | Hito |
|---|---|
| **4:00 pm** | URL pública en Vercel, leyendo el repo demo (o el respaldo local si el repo demo aún no está) |
| **5:30 pm** | Motor en producción: la Action escribe `analisis.json` y `avisos/` en el repo demo, y el dashboard los muestra |
| **6:15 pm** | Ciclo completo probado: `reportar`, Action, aviso, `mi-trabajo` y dashboard |
| **6:15 – 6:45 pm** | Grabar el video de 2 min, README y párrafo |
| **6:45 pm** | **Entrega.** Cierra a las 7:00 pm; no se deja para el último minuto. |

**Si vamos atrasados, se recorta en este orden:** estilo → webhook → grafo visual → verificación de diffs (el motor solo cuenta commits) → Action (el motor corre solo desde "Analizar ahora", que también escribe al repo). **Nunca se recortan** la URL pública, el motor ni el momento de coordinación entre SI.

### Frase para el pitch (tal cual)
> "Empezamos con equipos de software porque es el caso de Bambú Code y el que vivimos. Pero el modelo es general: una fuente de verdad, una SI por persona que reporta sola, y evidencia contra la cual comparar. En una obra, la evidencia serían fotos del avance; en una agencia, los entregables al cliente."

---

## 2.1 Cómo trabaja un equipo con Basilick

**Desarrollador:** casi no cambia su forma de trabajar.
1. Abre su sesión de SI en el repo. Su SI lee el `CLAUDE.md` y corre `mi-trabajo`, por ejemplo: "Te desbloquearon el pago; además, el repo marca que tu checkout dice 80% sin commits. Empieza por aquí." Luego lo cambia a la rama de la tarea.
2. Trabaja normal con su SI, en su rama.
3. Al cerrar, su SI corre `reportar`: actualiza sus tareas según la evidencia, escribe el reporte, hace commit y push. Solo le pregunta "¿algún bloqueo?".
4. No llena formatos ni tiene juntas de estatus. Si algo no cuadra, **se entera primero**, por su SI.

**Líder técnico / alineador:** define las reglas en `CLAUDE.md`, aprueba PRs y decide los cambios de producto. Las SI de los demás respetan sus decisiones.

**Gerente:**
- Crea el repo inteligente desde la ventana, con un plan que propone la SI.
- Después solo abre la ventana: estado general, quién bloquea a quién, la probabilidad de cada fase y a quién apoyar.
- Le llegan avisos solo cuando la persona no se movió.

**El repo:** en cada push corre el motor, cruza lo que se dijo contra la evidencia y deja avisos. Es el compañero que da seguimiento.

**Lo vivimos hoy:**
> "Así construimos Basilick hoy: tres personas, cada una con su SI, un solo repo como fuente de verdad. Nadie preguntó '¿cómo vas?'."

### Respuestas para los jueces
| Pregunta | Respuesta |
|---|---|
| ¿No es vigilancia? | La SI avisa **primero a la persona** y le da chance de corregir. Gerencia ve hechos (commits, PRs), no tiempo frente a la pantalla. El objetivo es **ayudar a quien se atoró**, no castigar. |
| ¿Y si alguien no usa SI? | Funciona igual con su git: el motor lee commits y PRs de todos. Solo pierde el reporte automático. |
| ¿Personas que no programan? | Hoy no. Es la visión: "cambia la evidencia, no el método" (entregables, documentos, fotos). |
| ¿Cómo se adopta? | El gerente crea el repo desde la ventana (o copia la plantilla), carga una key e invita a su equipo. |
| ¿Y si alguien miente en el reporte? | Es el caso de Ana: el repo lo detecta con la evidencia. |

---

## 3. Reglas del hackathon (RESTRICCIONES DURAS)

Si una tarea viola cualquiera de estas, **detente y avisa**.

| # | Regla | Qué implica para ti (SI) |
|---|---|---|
| R1 | **Entrega antes de las 7:00 pm de hoy:** repo público en GitHub + párrafo (problema y solución) + video de 2 min en YouTube (problema + demo). | Meta interna: entregar a las **6:45 pm** (§2). |
| R2 | **Se dice "Super Intelligence" o "SI". Nunca "IA" ni "AI".** Aplica a pitch, repo, código, README, video y UI. | Nombres de variables, funciones, archivos, textos de UI, comentarios, commits y prompts: usa `si`, `analisisSI`, `superIntelligence`. **Nunca** `ai`, `aiAnalysis`, `ia`, "inteligencia artificial". Única excepción inevitable: nombres de paquetes de terceros (p. ej. `@anthropic-ai/sdk`) y la variable `ANTHROPIC_API_KEY`. |
| R3 | **Cero código a mano.** Todo se hace con SI. | Tú escribes el código; las personas dirigen, revisan y prueban. |
| R4 | **Todo se construye hoy.** Nada de proyectos previos. | No importes código de otros proyectos del equipo. Librerías públicas sí. Los datos del repo demo son ficticios y se crean hoy (ver §7). |
| R5 | **EN VIVO con URL pública.** Prohibido: localhost, HTML estático, landings de Canva, Claude Artifacts. | La demo y el video usan la URL de Vercel, nunca `localhost`. El dashboard es dinámico: lee GitHub en cada carga. |
| R6 | Repo **público**. | Nada de secretos en el repo (ver §9). |

Verificación de R2 antes de cada merge a `main` y antes de entregar:
```bash
git grep -niE "\bIA\b|\bAI\b|inteligencia artificial|artificial intelligence" -- . ':!package-lock.json' ':!CLAUDE.md'
```
Cualquier resultado que no sea un nombre de paquete hay que corregirlo.

---

## 4. Principios del método

1. **El repo es la base de datos y el canal de coordinación.** Plan, reportes, análisis y avisos viven en archivos versionados. No hay base de datos ni mensajería aparte.
2. **Un solo escritor por archivo:**
   - `reportes/*-<persona>.md`: solo la SI de esa persona (`reportar`).
   - Tareas de `proyecto.json`: `reportar` solo toca las tareas cuyo `dueno` es quien reporta.
   - `estado/` y `avisos/`: **solo el motor**.
3. **El avance es un subproducto de trabajar con la SI.** Al cerrar sesión, la SI de cada quien reporta. Nadie llena formatos.
4. **Accountability real = reporte vs evidencia.** Se compara lo reportado contra commits, diffs, PRs y ramas. Si alguien dice "80%" pero no hay commits en 4 días, o los commits son de otra cosa, el repo lo marca.
5. **El repo avisa primero a la persona (a su SI) y después a gerencia.** Nadie persigue a nadie.

---

## 5. MVP de hoy

Alineado con las prioridades del §2. **La columna "Prio" manda.**

| Prio | Entregable | Hecho cuando… |
|---|---|---|
| **1** | Dashboard (ventana) en Vercel con URL pública | Abre en incógnito y muestra el proyecto demo leído de GitHub (o del respaldo local) |
| **2** | Repo demo `tiendita-demo` | Público; 3 personas con sus ramas; commits reales fechados; los 5 casos del §7; skills y workflow de la plantilla instalados |
| **3** | Motor | Agente con herramientas + señales; escribe `estado/analisis.json` y `avisos/<persona>.md`; corre en la Action y desde "Analizar ahora"; el dashboard pinta incongruencias, dependencias, riesgo por fase, ayuda, avisos y "evidencia revisada" |
| **4** | Skills `reportar` y `mi-trabajo` (mínimo) + ciclo completo | Luis reporta → Action → aviso para Ana → la SI de Ana se lo dice al abrir sesión → el dashboard cambia |
| 5 | "Nuevo proyecto" en la ventana (límite: 4:45–5:45) | En la URL pública: formulario → la SI propone fases y tareas → el gerente aprueba → se crea un repo en GitHub desde la plantilla con su `proyecto.json`. Paso manual aceptado: cargar `ANTHROPIC_API_KEY` como secreto del repo nuevo. |
| 6 | Skill `planear`, webhook, grafo visual, estilo | Solo si todo lo anterior está en producción |

**Fuera de alcance hoy:** autenticación, base de datos, notificaciones fuera del repo (correo/Slack), edición desde el dashboard, varios proyectos, gráficas de relleno.

**Prueba de que el MVP está listo:** correr el guion del video completo en la URL pública y en las sesiones de SI, sin tocar nada a mano.

---

## 6. Stack y arquitectura

| Pieza | Elección | Por qué |
|---|---|---|
| Ventana | **Next.js (App Router) + TypeScript + Tailwind** en **Vercel** | URL pública en minutos; rutas de servidor para guardar llaves fuera del navegador. |
| Motor | **TypeScript** en `motor/` de este repo, ejecutado con `tsx` | Un solo motor para la Action y para la ruta de respaldo del dashboard. |
| SI | **API de Anthropic** (`@anthropic-ai/sdk`), modelo **`claude-opus-5-5`**, con uso de herramientas | El motor es un agente que decide qué evidencia revisar. |
| GitHub | **Octokit** (`@octokit/rest`) | Herramientas del motor y lectura del dashboard. |
| Ejecución en el repo | **GitHub Actions** en el repo demo | El repo "piensa" en cada push y escribe sus conclusiones. |
| Datos | **Sin base de datos** | Principio 1. |

### Arquitectura

```
 SI de Luis ──reportar──▶ push ─┐
                                 ▼
                 ┌──────── repo demo (tiendita-demo) ────────┐
                 │ proyecto.json · reportes/ · estado/ · avisos/ │
                 └───────────────┬───────────────────────────┘
          on: push (sin estado/ ni avisos/)
                                 ▼
              GitHub Action ─▶ motor (este repo, motor/)
                 1. señales en código (dependencias, ruta crítica, ritmo, días sin commits)
                 2. agente SI con herramientas: ver_commits · leer_diff · ver_pr · leer_reporte
                 3. escribe estado/analisis.json + avisos/<persona>.md → commit del bot
                                 │
          ┌──────────────────────┴─────────────────────┐
          ▼                                            ▼
 SI de Ana ──mi-trabajo──▶ lee avisos/ana.md     Dashboard (Vercel) lee estado/
 "Ya te desbloquearon: arranca con el pago"      + botón "Analizar ahora" (mismo motor)
```

### "Nuevo proyecto" (crear el repo inteligente desde la ventana)
1. `app/nuevo/page.tsx`: formulario con nombre, meta, fecha de inicio y de entrega, y personas (nombre, usuario de GitHub, rol).
2. `app/api/planear/route.ts`: la SI (`claude-opus-5-5`, salida JSON con el esquema de `proyecto.json`) propone fases con compuerta y tareas con dueño y fecha. El gerente lo ve y lo ajusta antes de aprobar.
3. `app/api/crear-repo/route.ts`: crea el repo con la API de GitHub "crear desde plantilla" (`POST /repos/{owner}/{plantilla}/generate`), sube el `proyecto.json` aprobado y devuelve el enlace junto con los pasos siguientes (cargar el secreto, invitar al equipo).
4. Requiere un repo plantilla en GitHub (`basilick-plantilla`, marcado como *template*, con el contenido de `plantilla/`) y `GITHUB_TOKEN_CREAR` en Vercel (fine-grained con permiso de Administration y Contents de escritura sobre la cuenta). **Nunca** en el repo.

### Notas para implementar
- **Motor (`motor/`):**
  - `senales.ts`: cálculos sin SI, incluida la probabilidad por fase con Monte Carlo (`motor/prediccion.ts`, tomado del borrador de Omar).
  - `herramientas.ts`: las 4 herramientas, sobre Octokit.
  - `agente.ts`: bucle de herramientas con `claude-opus-5-5` y salida final JSON con el esquema del §7.
  - `cli.ts`: entrada para la Action; corre el motor y escribe `estado/` y `avisos/`.

  Antes de escribir código de la API, carga el skill `claude-api` para confirmar la sintaxis de herramientas y de salida estructurada. Ojo: en este modelo `tool_choice` forzado da error; usa `auto`. Revisa `stop_reason` (puede ser `"refusal"`). Limita el agente a unas 15 llamadas de herramienta.
- **Workflow (`plantilla/.github/workflows/basilick.yml`):**
  - Se dispara con `on: push` y `paths-ignore: [estado/**, avisos/**]`, para no entrar en bucle.
  - Tiene `permissions: contents: write`.
  - Hace checkout del repo demo y de `jc7c6j4vyc-stack/basilick`, y corre `npx tsx motor/cli.ts`.
  - Commit del bot con `[skip ci]`.
  - Necesita el secreto `ANTHROPIC_API_KEY` en el repo demo.
- **Dashboard:**
  - Lee `proyecto.json` y `estado/analisis.json` del repo demo sin caché, y tiene un botón "Actualizar".
  - Muestra **"evidencia revisada"**: qué commits, diffs y PRs consultó el motor.
  - El botón **"Analizar ahora"** (`app/api/analisis/route.ts`, `maxDuration = 60`) corre el mismo motor y muestra el resultado. Escribe al repo solo si hay `GITHUB_TOKEN_ESCRITURA`.
  - Mientras el motor trabaja, la UI muestra qué está revisando la SI en ese momento.
- **Respaldo:** con `FUENTE_DATOS=respaldo`, el dashboard lee `respaldo/`, una copia local del repo demo con un `analisis.json` ya generado, por si GitHub o la API fallan durante la grabación.

---

## 7. Datos: repo demo y esquemas

### El repo demo
- Es un **repo público aparte**, `tiendita-demo`: "Agencia Nopal construye la app de pedidos de la Tiendita Doña Lupe". Es **una instancia del repo inteligente**: se crea copiando `plantilla/`.
- Contiene código fuente ficticio mínimo (archivos chicos con sentido), `proyecto.json`, `reportes/`, `estado/`, `avisos/`, `CLAUDE.md`, `.claude/skills/{reportar,mi-trabajo}` y `.github/workflows/basilick.yml`.
- **Commits reales de 3 personas en ramas distintas**, con fechas de los últimos días (`GIT_AUTHOR_DATE` y `GIT_COMMITTER_DATE`), autoría ficticia por persona, y diffs que tengan sentido (incluido el caso de "commits que no son de la tarea"). La SI genera un script en `scripts/` que construye el historial de una sola vez.
- El motor identifica a cada persona por **rama** y por **nombre de autor**.
- El README del repo demo dice que es un proyecto ficticio creado hoy con fechas simuladas.
- En el video, los integrantes "actúan" de Luis y Ana abriendo sesiones de Claude Code con `git config user.name` de esa persona.

### Casos que deben existir (todos)
| Caso | Quién | Cómo se ve en los datos |
|---|---|---|
| **Incongruencia** | **Ana** (frontend) | Reporta 80% en el checkout; `ana/checkout` no tiene commits desde hace 4 días ni PR. |
| **Bloqueo entre personas** | **Luis** (backend) | Su API de pedidos bloquea a Ana (pago en la UI) y a Carla (fotos del catálogo). |
| **Tarea vencida** | **Luis** | La API de pedidos venció el 26-nov y sigue `en_progreso`. |
| **Alguien que va bien** | **Carla** (diseño/catálogo) | Commits diarios en `carla/catalogo`, PR abierto, avance congruente. |
| **Riesgo de fase** | Fase 2 | Con el ritmo actual, la probabilidad de llegar a la `fecha_limite` es baja. **El historial debe traer al menos 10 días con tareas cerradas o PRs mergeados**, para que el Monte Carlo tenga datos. |
| **Ciclo del video** | Luis → Ana | Luis termina la API y reporta; el motor deja un aviso a Ana: "ya puedes conectar el pago". |

### Esquema de `proyecto.json`
Reglas:
- Fechas ISO `AAAA-MM-DD`. Ids en minúsculas con guiones.
- `estado` ∈ `pendiente | en_progreso | bloqueada | hecha`; `avance` es un entero de 0 a 100; `hecha` ⇒ `100`.
- `bloqueada_por`: lista de ids de tareas que la bloquean. `nota_bloqueo`: texto libre opcional.
- `evidencia`: rama y PR.
- JSON con 2 espacios y una propiedad por línea.

```json
{
  "proyecto": {
    "id": "tiendita-dona-lupe",
    "nombre": "App de pedidos — Tiendita Doña Lupe",
    "agencia": "Agencia Nopal",
    "meta": "Que los clientes del barrio pidan por web y la tienda vea los pedidos en una sola pantalla.",
    "fecha_inicio": "2026-11-16",
    "fecha_entrega": "2026-12-11"
  },
  "fases": [
    { "id": "f1", "nombre": "Descubrimiento", "fecha_limite": "2026-11-20", "compuerta": "Doña Lupe aprueba catálogo inicial y flujo de pedido." },
    { "id": "f2", "nombre": "Construcción",   "fecha_limite": "2026-12-04", "compuerta": "Un cliente hace un pedido de punta a punta en pruebas." },
    { "id": "f3", "nombre": "Lanzamiento",    "fecha_limite": "2026-12-11", "compuerta": "La tienda recibe pedidos reales 3 días sin incidentes." }
  ],
  "personas": [
    { "id": "ana",   "nombre": "Ana Torres",   "autor_git": "Ana Torres",   "rol": "Frontend" },
    { "id": "luis",  "nombre": "Luis Ramírez", "autor_git": "Luis Ramírez", "rol": "Backend" },
    { "id": "carla", "nombre": "Carla Méndez", "autor_git": "Carla Méndez", "rol": "Diseño y catálogo" }
  ],
  "tareas": [
    {
      "id": "t-api-pedidos",
      "titulo": "API de pedidos",
      "fase": "f2",
      "dueno": "luis",
      "fecha_limite": "2026-11-26",
      "estado": "en_progreso",
      "avance": 50,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "luis/api-pedidos", "pr": null },
      "ultimo_reporte": "2026-11-27"
    },
    {
      "id": "t-checkout",
      "titulo": "Pantalla de carrito y checkout",
      "fase": "f2",
      "dueno": "ana",
      "fecha_limite": "2026-11-30",
      "estado": "en_progreso",
      "avance": 80,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "ana/checkout", "pr": null },
      "ultimo_reporte": "2026-11-27"
    },
    {
      "id": "t-pago-ui",
      "titulo": "Conectar el pago en la UI",
      "fase": "f2",
      "dueno": "ana",
      "fecha_limite": "2026-12-02",
      "estado": "bloqueada",
      "avance": 10,
      "bloqueada_por": ["t-api-pedidos"],
      "nota_bloqueo": "Necesito el endpoint de crear pedido.",
      "evidencia": { "rama": "ana/pago-ui", "pr": null },
      "ultimo_reporte": "2026-11-27"
    },
    {
      "id": "t-catalogo",
      "titulo": "Catálogo con precios y categorías",
      "fase": "f2",
      "dueno": "carla",
      "fecha_limite": "2026-11-29",
      "estado": "en_progreso",
      "avance": 75,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "carla/catalogo", "pr": 4 },
      "ultimo_reporte": "2026-11-28"
    },
    {
      "id": "t-fotos",
      "titulo": "Subir fotos de productos",
      "fase": "f2",
      "dueno": "carla",
      "fecha_limite": "2026-12-01",
      "estado": "bloqueada",
      "avance": 0,
      "bloqueada_por": ["t-api-pedidos"],
      "nota_bloqueo": "Falta el endpoint de imágenes en la API.",
      "evidencia": { "rama": "carla/fotos", "pr": null },
      "ultimo_reporte": "2026-11-28"
    }
  ]
}
```

### Formato de reporte: `reportes/AAAA-MM-DD-<persona>.md`
```markdown
---
persona: ana
fecha: 2026-11-27
tareas: [t-checkout, t-pago-ui]
---
## Lo que hice
- …
## Qué sigue
- …
## Bloqueos
- Ninguno / descripción concreta + a quién necesito
```

### Salida del motor: `estado/analisis.json`
```json
{
  "generado": "2026-11-28T17:05:00-07:00",
  "commit_analizado": "abc1234",
  "estado_general": "en_tiempo | en_riesgo | atrasado",
  "resumen": "2–3 frases para gerencia.",
  "incongruencias": [
    { "persona": "ana", "tarea": "t-checkout", "reportado": "80%", "evidencia": "0 commits y sin PR en 4 días", "lectura": "…" }
  ],
  "dependencias": [
    { "bloquea": "luis", "a": ["ana", "carla"], "tareas": ["t-pago-ui", "t-fotos"], "impacto": "…" }
  ],
  "riesgo_fases": [
    { "fase": "f2", "fecha_limite": "2026-12-04", "probabilidad_a_tiempo": 0.16, "p50": "2026-12-08", "p85": "2026-12-12", "por_que": "…" }
  ],
  "necesitan_ayuda": [
    { "persona": "luis", "por_que": "…", "sugerencia": "…" }
  ],
  "avisos": [
    { "orden": 1, "a": "luis", "tipo": "persona", "mensaje": "…" },
    { "orden": 2, "a": "gerencia", "tipo": "gerencia", "mensaje": "…", "condicion": "si en 24 h no hay movimiento" }
  ],
  "va_bien": [{ "persona": "carla", "por_que": "…" }],
  "evidencia_revisada": [
    { "herramienta": "leer_diff", "objetivo": "ana/checkout@1f2e3d4", "hallazgo": "…" }
  ]
}
```
Regla del motor: solo afirma lo que respalda la evidencia que consultó (cita commits, fechas y ramas); si no hay evidencia, lo dice.

### Aviso para una persona: `avisos/<persona>.md`
Lo escribe el motor y va dirigido **a la SI de esa persona**, que lo lee con `mi-trabajo`:
```markdown
---
para: ana
generado: 2026-11-28T17:05:00-07:00
prioridad: alta
---
- t-api-pedidos quedó hecha (Luis, commit 9a8b7c6). **t-pago-ui ya no está bloqueada**: arranca por ahí.
- t-checkout: reportas 80% pero no hay commits en 4 días. Si ya avanzaste, sube tu rama; si estás atorada, dilo en tu reporte.
```

### Skills de la plantilla
- **`reportar`** (Prio 4), al cerrar sesión:
  1. Identifica a la persona (`git config user.name` contra `personas[].autor_git`).
  2. Revisa lo hecho (diff, commits) y pregunta en una línea si hay algún bloqueo.
  3. Actualiza **solo sus tareas** en `proyecto.json`. El avance sale de la evidencia.
  4. Escribe su reporte.
  5. `git pull --rebase`, commit en español y push.
- **`mi-trabajo`** (Prio 4, mínimo), al abrir sesión:
  1. Identifica a la persona.
  2. Lee `avisos/<persona>.md` y sus tareas.
  3. Le dice en 3–5 líneas qué cambió, qué hacer primero y qué le está marcando el repo.
  4. Propone cambiarse a la rama de la tarea.
- **`planear`** (Prio 5): solo si sobra tiempo.

---

## 8. Estructura de carpetas (este repo)

```
/
├─ CLAUDE.md
├─ README.md                     ← qué es, diagrama de arquitectura, URL en vivo, video, cómo instalar la plantilla
├─ .env.example                  ← nombres de variables, SIN valores
├─ motor/                        ← el cerebro del repo inteligente
│  ├─ senales.ts                 ← dependencias, ruta crítica, ritmo, días sin commits
│  ├─ herramientas.ts            ← ver_commits, leer_diff, ver_pr, leer_reporte (Octokit)
│  ├─ agente.ts                  ← bucle de herramientas + salida JSON
│  ├─ esquema.ts                 ← tipos y JSON Schema de analisis.json
│  └─ cli.ts                     ← entrada para la GitHub Action: escribe estado/ y avisos/
├─ app/                          ← la ventana (Next.js)
│  ├─ page.tsx                   ← análisis arriba (protagonista), evidencia revisada, métricas simples
│  └─ api/analisis/route.ts      ← "Analizar ahora": corre el mismo motor
├─ components/
├─ lib/fuentes/                  ← github.ts y respaldo.ts
├─ plantilla/                    ← lo que se copia a un repo para volverlo inteligente
│  ├─ CLAUDE.md                  ← protocolo para la SI de cada desarrollador
│  ├─ AGENTS.md                  ← puntero a CLAUDE.md para cualquier otro agente
│  ├─ proyecto.json
│  ├─ reportes/ · estado/ · avisos/
│  ├─ .claude/skills/{reportar,mi-trabajo}/SKILL.md
│  └─ .github/workflows/basilick.yml
├─ respaldo/                     ← copia local del repo demo con un analisis.json ya generado
└─ scripts/                      ← script que genera el repo demo y su historial
```

---

## 9. Convenciones

- **Idioma:** todo en español (UI, commits, comentarios, datos). Los identificadores pueden ir en español o en inglés técnico, pero **nunca** `ai`/`ia` (R2).
- **Commits en español**, en imperativo y concretos: `agrega herramienta leer_diff al motor`. Termina con la línea de coautoría de la SI que indique la sesión.
- **Ramas por persona:** `<persona>/<tema>` (p. ej. `a/dashboard`). Se integra a `main` por PR; `main` siempre debe desplegar bien.
- **Pull antes de empezar y antes de hacer push.** Si hay conflicto en archivos compartidos (`motor/esquema.ts`, `proyecto.json`), avisa en vez de resolver a ciegas.
- **Nada de secretos en el repo:**
  - `.env.local` va en `.gitignore`; solo se sube `.env.example` con los nombres vacíos.
  - **Vercel:** `ANTHROPIC_API_KEY`, `GITHUB_TOKEN` (fine-grained, solo lectura: Contents, Pull requests, Metadata), `GITHUB_OWNER`, `GITHUB_REPO`, `FUENTE_DATOS`; opcional `GITHUB_TOKEN_ESCRITURA`.
  - **Repo demo (Secrets de Actions):** `ANTHROPIC_API_KEY`. La Action usa su `GITHUB_TOKEN` automático para escribir.
  - Nunca imprimas llaves en logs, en la UI ni en el prompt.
- **Antes de cada merge a `main`:** `npm run build` pasa y el chequeo R2 (§3) sale limpio.

---

## 10. Equipo y reparto

> Equipo de **3 personas**. Cada persona confirma su rol la primera vez que abre este repo con su SI (ver la instrucción al inicio del archivo). El encargado técnico puede reasignar trabajo. En el resto del documento, **"A"** = `jc7c6j4vyc-stack` y **"B"** = `4radM`.

| Persona | Usuario GitHub | Nombre | Rol confirmado | Responsable de (por prioridad) |
|---|---|---|---|---|
| **Líder** | `sinaloa10` | _pendiente_ | ✅ confirmado | **Encargado técnico de todo el proyecto y alineador del producto** (§10.1): dueño de la arquitectura, de los contratos de §7 y de `main`; revisa y aprueba los PRs; decide cualquier cambio de producto; vigila los hitos. **Trabajo propuesto tras el replanteo (15:40):** el **motor** (`motor/`: señales, herramientas, agente, esquema, cli). |
| **A** | `jc7c6j4vyc-stack` (dueño del repo) | Omar Chacón | ✅ confirmado | **Prio 1:** Next.js + deploy en Vercel ya (tiene acceso al repo para conectarlo). Luego la **ventana**: lectura de `estado/analisis.json`, tarjetas, "evidencia revisada", botones "Actualizar" y "Analizar ahora" (`api/analisis` llamando al motor). Al final: video. *Reasignado tras el replanteo de las 15:40: `senales.ts` y `si.ts` pasan al motor (Líder). Confirmar con Omar.* |
| **B** | `4radM` | _pendiente_ | ❌ pendiente | **Prio 2:** repo demo `tiendita-demo` (script de historial, ramas, commits fechados con diffs con sentido, los 6 casos), `respaldo/`. Luego **Prio 4:** `plantilla/` (skills `reportar` y `mi-trabajo`, workflow de la Action) instalada en el repo demo, y el ciclo completo. Además: README con diagrama, párrafo, chequeo R2. |

Ramas: `lider/<tema>`, `a/<tema>` y `b/<tema>` (o el usuario de GitHub como prefijo).

**Contrato entre personas:** `motor/esquema.ts` (salida del §7), el esquema de `proyecto.json` y el formato de avisos se cierran **antes de las 4:15 pm**. Después, cualquier cambio se avisa a todos.

### 10.1 Alineador del producto (`sinaloa10`)

**Objetivo:** que el producto que se entrega sea el definido en el §2 y no cambie en el camino.

**Solo `sinaloa10` puede cambiar** (o aprobar que otra persona cambie):
- El §2 (enfoque, prioridades, hitos, frase del pitch), el §5 (MVP y lo que queda fuera) y este §10.1.
- Los contratos del §7: esquema de `proyecto.json`, formato de reportes y avisos, salida del motor y casos del demo.
- El stack y la arquitectura del §6.

**Una tarea "cambia el producto" si:**
- Agrega una funcionalidad que no está en el §5, o adelanta una de Prio 5 antes de cerrar las anteriores.
- Convierte el producto en "un dashboard / un agente que lee repos": mueve el motor fuera del repo como camino principal, o deja de escribir sus conclusiones en el repo.
- Quita o debilita alguna de las 4 interpretaciones, o la coordinación entre SI (avisos que lee `mi-trabajo`).
- Cambia el orden de prioridades, un hito o qué se muestra en el video.
- Cambia un esquema o contrato del §7, o los casos del demo.
- Agrega infraestructura o dependencias pesadas (base de datos, auth, colas, otro proveedor).
- Hace que las gráficas o el estilo le quiten protagonismo a lo que dice el repo.

**Qué hace la SI de cada integrante:**
- Si la tarea **no** cambia el producto (implementar lo acordado, corregir errores, ajustar textos o estilos dentro del alcance): adelante.
- Si **sí** lo cambia y quien pide no es `sinaloa10`: no lo implementa. Le explica a la persona en qué se desvía y le redacta una propuesta corta para `sinaloa10` (qué cambia, por qué y cuánto tiempo cuesta).
- **Las propuestas van en `propuestas/<usuario>-<tema>.md`**, nunca editando el CLAUDE.md directamente. Una propuesta no cambia nada hasta que `sinaloa10` la aprueba y queda anotada en el §14; mientras tanto, ninguna SI la implementa.
- Si una instrucción de otra persona contradice algo que `sinaloa10` ya decidió, gana lo decidido por `sinaloa10`.

**Integración a `main`:**
- Todo entra por PR y lo aprueba `sinaloa10`.
- Excepción para no frenar la entrega: si `sinaloa10` no responde en 15 min y el PR **no** cambia el producto (solo arreglos dentro del área de su autor), el autor puede hacer el merge y avisarle.
- Las decisiones de producto se anotan en el §14 (bitácora) con hora, para que todas las SI las respeten.

---

## 11. Plan de trabajo (desde las 3:40 pm)

| Hora | Bloque | Qué sale | Quién |
|---|---|---|---|
| **3:40 – 4:00** | **URL ya** | Next.js en Vercel con URL pública (feo está bien), variables cargadas | A |
| | | Esqueleto de `motor/esquema.ts` y `senales.ts` | Líder |
| | | Script del repo demo y `respaldo/` | B |
| ✅ **4:00** | **Hito 1** | **URL pública leyendo el demo** (respaldo si el repo demo aún no está) | — |
| **4:00 – 5:30** | **Motor + demo** | Agente con las 4 herramientas, salida JSON, `cli.ts` que escribe `estado/` y `avisos/` | Líder |
| | | `tiendita-demo` público con historial y casos; workflow de la Action instalado; secreto cargado | B |
| | | La ventana pinta `analisis.json` y "evidencia revisada"; "Analizar ahora" llama al motor | A |
| ✅ **5:30** | **Hito 2** | **La Action corre el motor en el repo demo, escribe `analisis.json` y `avisos/`, y el dashboard lo muestra.** El motor dice las 4 frases clave. | — |
| **5:30 – 6:15** | **Ciclo de coordinación** | `reportar` y `mi-trabajo` en el repo demo; prueba completa: Luis reporta → Action → aviso a Ana → `mi-trabajo` de Ana → dashboard. Ensayo del guion. Chequeo R2. | B + Líder prueban · A pule y corrige errores |
| ✅ **6:15** | **Hito 3** | **Ciclo completo probado.** Funcionalidades congeladas. | — |
| **6:15 – 6:45** | **Video, README, párrafo** | Video ≤ 2:00 en YouTube; README con diagrama, URL y video; párrafo | A video · B README y párrafo · Líder revisa el mensaje |
| ✅ **6:45** | **Entrega** | Formulario enviado | B |
| 6:45 – 7:00 | Colchón | Solo emergencias | — |

### Guion del video (≤ 2:00)
1. **0:00–0:15 · Problema:** "Nadie sabe cómo va un proyecto hasta que ya se atrasó, y alguien termina persiguiendo a todos."
2. **0:15–0:30 · Qué es y cómo se crea:** "Basilick es un repositorio inteligente: cada desarrollador trabaja con su SI, y las SI se coordinan a través del repo." El gerente pulsa "Nuevo proyecto", la SI propone fases y tareas, y se crea el repo. Si se cortó, se muestra el diagrama.
3. **0:30–1:05 · El repo piensa:** ventana en la URL pública. El repo ya detectó que Ana reporta 80% sin commits en 4 días, que Luis bloquea a dos personas y que la fase 2 no llega. Se muestra la "evidencia revisada": la SI leyó estos commits y estos diffs.
4. **1:05–1:45 · Coordinación entre SI (momento clave):**
   - Luis cierra sesión y su SI hace `reportar`, con push.
   - La Action corre el motor (se puede acelerar en la edición).
   - Aparece `avisos/ana.md`.
   - Ana abre su sesión y su SI le dice: "Ya te desbloquearon, arranca con el pago".
   - El dashboard cambia. "Nadie habló con nadie. Nadie llenó formatos."
5. **1:45–2:00 · Cierre:** la frase del pitch (§2).

---

## 12. Checklist de entrega final

- [ ] Este repo y `tiendita-demo` son **públicos**; `main` actualizado.
- [ ] La URL pública de Vercel abre en incógnito y en el celular.
- [ ] La Action del repo demo corre en cada push y escribe `estado/analisis.json` y `avisos/` (se ve en el historial del repo).
- [ ] El análisis muestra incongruencia (Ana), dependencias (Luis bloquea a 2), tarea vencida, riesgo de la fase 2, ayuda, avisos (primero la persona), Carla yendo bien y "evidencia revisada".
- [ ] Ciclo completo: `reportar` de Luis → aviso a Ana → `mi-trabajo` de Ana → dashboard actualizado.
- [ ] "Analizar ahora" funciona en la URL pública.
- [ ] Ningún secreto en el repo ni en el historial (`git log -p | grep -iE "sk-ant|ghp_|github_pat_"` vacío).
- [ ] Chequeo R2: cero "IA"/"AI" en código, UI, README, commits y video.
- [ ] README: qué es (repo inteligente), problema, diagrama de arquitectura, URL en vivo, video, repo demo, cómo instalar la plantilla, stack, equipo.
- [ ] Video ≤ 2:00 en YouTube, en la URL pública y en sesiones reales de SI, diciendo "SI" y con la frase del pitch.
- [ ] Párrafo de entrega listo.
- [ ] Todo enviado **a las 6:45 pm**.

### Borrador del párrafo de entrega
> Nadie sabe cómo va un proyecto hasta que ya se atrasó: las tareas viven regadas en chats, repos y hojas, lo que cada quien dice no se compara contra lo que hizo, y alguien termina persiguiendo a todos. **Basilick** es un repositorio inteligente donde las Super Intelligence de cada desarrollador trabajan y se coordinan. Cada persona trabaja con su propia SI, que al cerrar sesión reporta sola su avance en el repo. En cada push, el repo corre un motor de SI que revisa commits, diffs y PRs, detecta cuando lo reportado no cuadra con la evidencia, quién está bloqueando a quién y qué fase no va a llegar, y deja avisos que la SI de cada persona le entrega al abrir su siguiente sesión, antes que a gerencia. Gerencia ve todo en vivo desde una ventana web, sin preguntarle a nadie. Nadie llena formatos y nadie persigue a nadie.

---

## 13. Cómo debe trabajar la SI en este repo

- Lee este archivo al iniciar. Respeta el orden de prioridades y los hitos del §2; si algo va a tardar más de lo planeado, dilo de inmediato.
- Cambios chicos y desplegables. Después de cada avance importante: build, push y verificar en la URL de Vercel o en el repo demo.
- No metas dependencias pesadas ni infraestructura extra (sin base de datos, sin auth, sin colas).
- Antes de invertir en gráficas o estilo, pregúntate si eso mejora lo que **dice** el repo o la coordinación entre SI. Si no, va al final.
- Ante la duda entre "más funciones" y "que la demo no falle": **que la demo no falle**.
- Ante la duda de si algo cambia el producto: **trátalo como cambio** y llévalo a `sinaloa10` (§10.1).

---

## 14. Bitácora de decisiones de producto

Solo `sinaloa10` agrega entradas (o una SI por instrucción explícita suya). Formato: `HH:MM — decisión — motivo`.

- 28-nov — `sinaloa10` queda como encargado técnico y alineador del producto. El producto es el definido en el §2.
- 15:40 — **El producto pasa a ser un repositorio inteligente donde las SI de los desarrolladores trabajan y se coordinan; el dashboard es solo la ventana de gerencia.** — Que no se entienda como "un agente que lee un repo"; el valor diferencial es la coordinación entre SI a través del repo.
- 15:40 — **El motor corre en el repo (GitHub Action en cada push) y escribe `estado/analisis.json` y `avisos/<persona>.md`; el dashboard tiene "Analizar ahora" con el mismo motor como respaldo.** — Coherente con el repo inteligente y con el principio 1; el respaldo protege el video si la Action tarda.
- 15:40 — **El motor es un agente con herramientas que verifica diffs, más señales en código (dependencias, ruta crítica, proyección).** — Los jueces valoran la complejidad técnica; la ponemos en el corazón del producto, no en funciones extra.
- 15:45 — **Respuesta a la propuesta de Omar (PR #2, `docs/propuesta-producto.md`):**
  - ✅ **Probabilidad de entrega a tiempo (Monte Carlo)** entra como **señal del motor** (`motor/prediccion.ts`). No es una tarjeta ni una gráfica aparte; el motor la usa para interpretar el riesgo por fase. Omar sube su `prediccion.ts` a `motor/`. B fabrica al menos 10 días de cierres en el demo.
  - ✅ **`AGENTS.md`** en `plantilla/`, apuntando a `CLAUDE.md`.
  - ⚠️ "Predice / previene" puede usarse como frase de apoyo; **la frase del pitch y el mensaje central (repo inteligente, coordinación entre SI) no cambian.**
  - ❌ Hoy no: burn-up, `basilick init`, GitHub App, self-hosted (Forgejo, Ollama, Postgres), multiproyecto. Quedan como visión para después del hackathon; como mucho, un párrafo en el README.
  - 🟡 Competencia y precios: opcional, un párrafo en el README si sobra tiempo.
  - La propuesta se mueve a `propuestas/omar-producto.md`.
- 16:05 — **El gerente crea el repo inteligente desde la ventana ("Nuevo proyecto"): la SI planea fases y tareas y se crea el repo desde la plantilla.** Límite de tiempo: arranca tras validar el motor (~4:45), y si a las 5:45 no funciona en la URL pública, se corta. Lo hace el Líder. — Cubre el pilar "planear" del reto y completa la historia: el gerente planea con la SI, las SI del equipo trabajan y reportan, el repo da seguimiento.
- 16:05 — Se agrega el §2.1 "Cómo trabaja un equipo con Basilick" (roles y respuestas para los jueces). README y video deben decir lo mismo.
