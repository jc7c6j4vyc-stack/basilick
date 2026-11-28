# CLAUDE.md — Basilick · "SI for Teams"

> Este archivo es el contexto compartido del equipo. Toda sesión de SI (Claude Code) que abra este repo debe leerlo completo antes de hacer cualquier cosa. Si algo aquí choca con lo que te pide alguien del equipo, avisa del choque antes de actuar.

> **⚠️ PRIMERA ACCIÓN OBLIGATORIA — Confirmar rol.** Mientras la tabla del §10 diga "Rol confirmado: ❌ pendiente" para la persona con la que hablas, **antes de cualquier otra tarea**:
> 1. Pregúntale cuál de los usuarios de GitHub con rol pendiente es (`jc7c6j4vyc-stack` o `4radM`). Puedes sugerirlo con `git config user.name` / `git config user.email`, pero confírmalo con ella.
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

**El problema:** nadie sabe cómo va un proyecto hasta que ya se atrasó. Las tareas están regadas en chats, repos y hojas; nadie sabe quién se atoró ni por qué; alguien termina persiguiendo a todos.

**Pitch (una línea):**
> "Cada persona trabaja con su SI en su propia sesión; el repo es la única fuente de verdad; gerencia ve en vivo cómo va todo y quién necesita ayuda, sin preguntarle a nadie."

**Cómo funciona:**
1. El repo del proyecto guarda el plan y el estado en archivos (`proyecto.json` + `reportes/`).
2. Cada integrante trabaja con su propia sesión de SI. Al cerrar sesión, el skill `reportar` actualiza el estado, escribe el reporte y hace commit/push. Nadie llena formatos.
3. Un **dashboard web desplegado** lee ese repo y la actividad real de GitHub (commits, PRs, ramas). Una SI interpreta todo: dice qué no cuadra, quién bloquea a quién, qué fase no va a llegar, y quién necesita ayuda y a quién avisar primero.

Todo es original y genérico, hecho hoy desde cero. No se copia nada de ningún repo de empresa.

---

## 2. Enfoque y prioridades

### El producto es el dashboard; el método son las tripas
- **Lo que entregamos es el dashboard web para gerencia.** Resuelve el problema ("nadie sabe cómo va el proyecto") y es lo que tiene la URL pública.
- **El repo con el método** (`proyecto.json`, reportes, skills) **son las tripas**: alimentan al dashboard. Hoy solo construimos lo mínimo para que el demo funcione, no el framework completo.

### El valor es la SI que interpreta, no las gráficas
Las gráficas de avance las tiene cualquier Jira. **Nuestro valor es la SI que lee el repo y lo interpreta.** En la UI, el panel de la SI va primero y es lo más grande; las métricas acompañan. La SI tiene que decir cosas como:

| Interpretación | Ejemplo de lo que debe decir la SI |
|---|---|
| **Reporte vs evidencia** | "Ana reporta 80% pero no hay commits ni PR en 4 días." |
| **Dependencias** | "Luis está bloqueando a dos personas." |
| **Riesgo** | "La fase 2 no llega a su fecha a este ritmo." |
| **Quién necesita ayuda y a quién avisar** | "Luis necesita ayuda con X. Avisar primero a Luis; si en 24 h no se mueve, a gerencia." |

**El pitch y el video giran alrededor de estas cuatro interpretaciones.**

### Prioridades (en este orden; no se avanza a la siguiente sin cerrar la anterior)
1. **Dashboard desplegado en Vercel con URL pública** en la primera hora, aunque sea feo. Sin URL no hay entrega.
2. **Análisis con SI en el dashboard:** reporte vs evidencia, bloqueos y dependencias, riesgo por fase, quién necesita ayuda. La salida es **JSON estructurado** que la UI pinta como tarjetas, no un bloque de texto.
3. **Repo demo con datos realistas:** un proyecto de software ficticio (una agencia construyendo la app de una tiendita) con `proyecto.json`, reportes y **commits reales de 3 personas en distintas ramas**. Debe traer preparados al menos: un bloqueo entre personas, una incongruencia entre reporte y evidencia, una tarea vencida y alguien que va bien.
4. **Skill `reportar` funcionando:** al cerrar su sesión, la SI de la persona actualiza `proyecto.json`, escribe su reporte y hace commit/push. **Momento clave del video:** alguien reporta desde su sesión, se refresca el dashboard y cambia el análisis. Nadie llenó formatos.
5. **Solo si sobra tiempo:** skills `planear` y `mi-trabajo`, y una vista "mis tareas" por persona.

### Hitos de tiempo (hoy)
| Hora | Hito |
|---|---|
| **4:00 pm** | Dashboard desplegado con URL pública, leyendo el repo demo |
| **5:30 pm** | Análisis con SI funcionando **en producción** |
| **6:15 pm** | Skill `reportar` probado de punta a punta (reporte, push, dashboard, análisis nuevo) |
| **6:15 – 6:45 pm** | Grabar el video de 2 min, README y párrafo |
| **6:45 pm** | **Entrega.** Cierra a las 7:00 pm; no se deja para el último minuto. |

Si un hito se pasa, se recorta la prioridad más baja que esté en curso. Nunca se recorta el video ni la entrega.

### Frase para el pitch (tal cual)
> "Empezamos con equipos de software porque es el caso de Bambú Code y el que vivimos. Pero el modelo es general: una fuente de verdad, una SI por persona que reporta sola, y evidencia contra la cual comparar. En una obra, la evidencia serían fotos del avance; en una agencia, los entregables al cliente."

---

## 3. Reglas del hackathon (RESTRICCIONES DURAS)

Si una tarea viola cualquiera de estas, **detente y avisa**.

| # | Regla | Qué implica para ti (SI) |
|---|---|---|
| R1 | **Entrega antes de las 7:00 pm de hoy:** repo público en GitHub + párrafo (problema y solución) + video de 2 min en YouTube (problema + demo). | Meta interna: entregar a las **6:45 pm** (§2). |
| R2 | **Se dice "Super Intelligence" o "SI". Nunca "IA" ni "AI".** Aplica a pitch, repo, código, README, video y UI. | Nombres de variables, funciones, archivos, textos de UI, comentarios, commits y prompts: usa `si`, `analisisSI`, `superIntelligence`. **Nunca** `ai`, `aiAnalysis`, `ia`, "inteligencia artificial". Única excepción inevitable: nombres de paquetes de terceros (p. ej. `@anthropic-ai/sdk`) y la variable `ANTHROPIC_API_KEY`. |
| R3 | **Cero código a mano.** Todo se hace con SI. | Tú escribes el código; las personas dirigen, revisan y prueban. |
| R4 | **Todo se construye hoy.** Nada de proyectos previos. | No importes código de otros proyectos del equipo. Librerías públicas sí. Los datos del repo demo son ficticios y se crean hoy (ver §7). |
| R5 | **EN VIVO con URL pública.** Prohibido: localhost, HTML estático, landings de Canva, Claude Artifacts. | La demo y el video usan la URL de Vercel, nunca `localhost`. El dashboard es dinámico: lee GitHub y llama a la SI del lado del servidor. |
| R6 | Repo **público**. | Nada de secretos en el repo (ver §9). |

Verificación de R2 antes de cada merge a `main` y antes de entregar:
```bash
git grep -niE "\bIA\b|\bAI\b|inteligencia artificial|artificial intelligence" -- . ':!package-lock.json' ':!CLAUDE.md'
```
Cualquier resultado que no sea un nombre de paquete hay que corregirlo.

---

## 4. Principios del método

1. **El repo es la base de datos.** El estado vive en archivos versionados (`proyecto.json`, `reportes/`). No hay base de datos aparte.
2. **Un solo escritor por archivo.** Cada persona escribe solo sus reportes (`reportes/*-<persona>.md`). `proyecto.json` solo lo modifican los skills, y `reportar` solo toca las tareas cuyo `dueno` es quien reporta.
3. **El avance es un subproducto de trabajar con la SI.** Al cerrar sesión, la SI de cada quien reporta. Nadie llena formatos.
4. **Accountability real = reporte vs evidencia.** Se compara lo reportado (estado, % de avance) contra commits, PRs y ramas. Si alguien dice "80%" pero no hay commits en 4 días, la SI lo marca.
5. **La SI avisa primero a la persona y después a gerencia.** El análisis siempre ordena los avisos así. Nadie persigue a nadie.

---

## 5. MVP de hoy

Alineado con las prioridades del §2. **La columna "Prio" manda.**

| Prio | Entregable | Hecho cuando… |
|---|---|---|
| **1** | Dashboard en Vercel con URL pública | La URL abre y muestra el proyecto demo leído de GitHub (o del respaldo local mientras el repo demo no existe) |
| **2** | Análisis con SI | Botón "¿Cómo va el proyecto?" devuelve JSON y la UI pinta: incongruencias, dependencias/bloqueos, riesgo por fase, quién necesita ayuda y orden de avisos |
| **3** | Repo demo en GitHub | 3 personas, ramas propias, commits reales con fechas de los últimos días; los 4 casos preparados (§7) |
| **4** | Skill `reportar` | Desde una sesión de Claude Code en el repo demo, `reportar` hace push; al pulsar "Actualizar" en el dashboard cambia el análisis |
| 5 | `planear`, `mi-trabajo`, vista "mis tareas" | Solo si todo lo anterior está en producción |

**Fuera de alcance hoy:** autenticación, base de datos, notificaciones reales (correo/Slack), edición desde el dashboard, gráficas elaboradas, varios proyectos.

---

## 6. Stack y arquitectura

| Pieza | Elección | Por qué |
|---|---|---|
| App | **Next.js (App Router) + TypeScript + Tailwind** | Front y back en un solo proyecto; rutas de servidor para guardar llaves fuera del navegador. |
| Hosting | **Vercel** | Deploy en minutos desde GitHub, URL pública. |
| GitHub | **Octokit** (`@octokit/rest`) con token *fine-grained* de **solo lectura** | Leer `proyecto.json`, `reportes/`, commits por rama, PRs y ramas del repo demo. |
| SI | **API de Anthropic** (`@anthropic-ai/sdk`), solo del lado del servidor | Modelo **`claude-opus-5-5`**. |
| Datos | **Sin base de datos** | Principio 1. |

### Flujo del dashboard
1. `lib/fuentes/github.ts` trae `proyecto.json`, los reportes y, por cada tarea, los commits de su rama y su PR.
2. `lib/senales.ts` calcula **señales objetivas** sin SI: días desde el último commit por rama, vencimientos, quién bloquea a quién, ritmo de avance por fase.
3. `lib/si.ts` manda a la SI los datos crudos y las señales; la SI devuelve la **interpretación** en JSON (esquema en §7).
4. La UI muestra arriba el panel de la SI y abajo las métricas simples. Si la SI falla, las señales del paso 2 se siguen viendo.

### Notas para implementar
- **Botón "Actualizar"** que vuelve a leer GitHub sin caché (`cache: 'no-store'` o revalidación bajo demanda). Es indispensable para el momento clave del video: reportar, refrescar y ver el cambio.
- Llamada a la SI en `app/api/analisis/route.ts` (o Server Action), nunca en el cliente. `max_tokens` ~16000, sin streaming. Pide **structured outputs** (`output_config.format` con JSON Schema). Antes de escribir el código, carga el skill `claude-api` para confirmar la sintaxis exacta.
- Revisa `stop_reason` antes de leer la respuesta (puede ser `"refusal"`).
- `export const maxDuration = 60` en la ruta (Vercel).
- **Respaldo:** `FUENTE_DATOS=github|respaldo`. `respaldo` lee una copia local del repo demo en `respaldo/` por si GitHub falla durante la grabación.

---

## 7. Datos: repo demo y esquemas

### El repo demo (Prioridad 3)
- Es un **repo público aparte**, p. ej. `<org>/tiendita-demo`: "Agencia Nopal construye la app de pedidos de la Tiendita Doña Lupe".
- Contiene código fuente ficticio mínimo (archivos chicos con sentido), `proyecto.json`, `reportes/`, `CLAUDE.md` del proyecto y `.claude/skills/reportar/SKILL.md`.
- **Commits reales de 3 personas en ramas distintas**, con fechas de los últimos días (`GIT_AUTHOR_DATE` y `GIT_COMMITTER_DATE`) para que "4 días sin commits" sea verdad en GitHub. Autoría con el nombre y correo ficticios de cada persona (`git -c user.name=... -c user.email=...`). La SI genera un script que construye todo el historial de una sola vez.
- El dashboard identifica a cada persona por **rama** (`evidencia.rama`) y por **nombre de autor**, no por cuenta de GitHub.
- El README del repo demo dice claramente que es un proyecto ficticio creado hoy con fechas simuladas.

### Casos que deben existir (todos)
| Caso | Quién | Cómo se ve en los datos |
|---|---|---|
| **Incongruencia** | **Ana** (frontend) | Reporta 80% en el checkout; su rama `ana/checkout` no tiene commits desde hace 4 días y no tiene PR. |
| **Bloqueo entre personas** | **Luis** (backend) | Su API de pedidos bloquea a Ana (pago en la UI) y a Carla (fotos del catálogo). "Luis está bloqueando a dos personas." |
| **Tarea vencida** | **Luis** | La API de pedidos venció el 26-nov y sigue `en_progreso`. |
| **Alguien que va bien** | **Carla** (diseño/catálogo) | Commits diarios, PR abierto, avance reportado congruente con la evidencia. |
| **Riesgo de fase** | Fase 2 | Con el ritmo actual, la proyección pasa la `fecha_limite` de la fase. |

### Esquema de `proyecto.json`
Reglas:
- Fechas ISO `AAAA-MM-DD`. Ids en minúsculas con guiones.
- `estado` ∈ `pendiente | en_progreso | bloqueada | hecha`; `avance` es un entero de 0 a 100; `hecha` ⇒ `100`.
- `bloqueada_por`: lista de ids de tareas que la bloquean (puede estar vacía). `nota_bloqueo`: texto libre opcional.
- `evidencia`: rama y PR; es la base del cruce reporte vs evidencia.
- JSON con 2 espacios y **una propiedad por línea** (menos conflictos de git).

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

### Salida de la SI (JSON que pinta la UI)
```json
{
  "estado_general": "en_tiempo | en_riesgo | atrasado",
  "resumen": "2–3 frases para gerencia.",
  "incongruencias": [
    { "persona": "ana", "tarea": "t-checkout", "reportado": "80%", "evidencia": "0 commits y sin PR en 4 días", "lectura": "…" }
  ],
  "dependencias": [
    { "bloquea": "luis", "a": ["ana", "carla"], "tareas": ["t-pago-ui", "t-fotos"], "impacto": "…" }
  ],
  "riesgo_fases": [
    { "fase": "f2", "fecha_limite": "2026-12-04", "proyeccion": "2026-12-09", "por_que": "…" }
  ],
  "necesitan_ayuda": [
    { "persona": "luis", "por_que": "…", "sugerencia": "…" }
  ],
  "avisos": [
    { "orden": 1, "a": "luis", "tipo": "persona", "mensaje": "…" },
    { "orden": 2, "a": "gerencia", "tipo": "gerencia", "mensaje": "…", "condicion": "si en 24 h no hay movimiento" }
  ],
  "va_bien": [{ "persona": "carla", "por_que": "…" }]
}
```
Regla del prompt: la SI solo afirma lo que respaldan los datos que recibió (cita commits, fechas y ramas); si no hay evidencia, lo dice.

### Skill `reportar` (Prioridad 4)
Vive en el repo demo (`.claude/skills/reportar/SKILL.md`) y en una copia de referencia en este repo (`metodo/skills/reportar/SKILL.md`). Al cerrar sesión:
1. Identifica a la persona (`git config user.name` contra `personas[].autor_git`).
2. Revisa lo hecho en la sesión (diff, commits) y le pregunta en una sola línea si hay algún bloqueo.
3. Actualiza `estado`, `avance`, `bloqueada_por`, `nota_bloqueo`, `evidencia` y `ultimo_reporte` **solo de sus tareas**. El avance sale de la evidencia: si no hay commits, no sube el %.
4. Escribe `reportes/AAAA-MM-DD-<persona>.md`.
5. `git pull --rebase` → commit en español → push.

`planear` y `mi-trabajo` son Prioridad 5: solo si sobra tiempo.

---

## 8. Estructura de carpetas (este repo)

```
/
├─ CLAUDE.md                     ← este archivo
├─ README.md                     ← problema, solución, URL en vivo, video, cómo funciona
├─ .env.example                  ← nombres de variables, SIN valores
├─ app/
│  ├─ page.tsx                   ← dashboard: panel de la SI arriba, métricas abajo
│  └─ api/analisis/route.ts      ← POST: arma el contexto y llama a la SI
├─ components/                   ← tarjetas de incongruencia, dependencias, riesgo, avisos, métricas
├─ lib/
│  ├─ tipos.ts                   ← tipos de proyecto.json, reportes, actividad, salida de la SI
│  ├─ fuentes/github.ts          ← lee el repo demo vía Octokit
│  ├─ fuentes/respaldo.ts        ← lee respaldo/ (copia local)
│  ├─ senales.ts                 ← señales objetivas sin SI
│  └─ si.ts                      ← prompt, esquema JSON y llamada a Claude
├─ respaldo/                     ← copia local del repo demo (proyecto.json, reportes, actividad.json)
├─ metodo/                       ← referencia del método (lo mínimo)
│  └─ skills/reportar/SKILL.md
└─ scripts/                      ← script que genera el historial del repo demo
```

El repo demo (`tiendita-demo`) es aparte y tiene su propio `proyecto.json`, `reportes/`, `CLAUDE.md` y `.claude/skills/reportar/`.

---

## 9. Convenciones

- **Idioma:** todo en español (UI, commits, comentarios, datos). Los identificadores pueden ir en español o en inglés técnico, pero **nunca** `ai`/`ia` (R2).
- **Commits en español**, en imperativo y concretos: `agrega tarjetas de dependencias al dashboard`. Termina con la línea de coautoría de la SI que indique la sesión.
- **Ramas por persona:** `<persona>/<tema>` (p. ej. `a/dashboard`). Se integra a `main` por PR; `main` siempre debe desplegar bien.
- **Pull antes de empezar y antes de hacer push.** Si hay conflicto en archivos compartidos (`lib/tipos.ts`, `proyecto.json`), avisa en vez de resolver a ciegas.
- **Nada de secretos en el repo:**
  - `.env.local` va en `.gitignore`; solo se sube `.env.example` con los nombres vacíos.
  - Variables en Vercel: `ANTHROPIC_API_KEY`, `GITHUB_TOKEN` (fine-grained, solo lectura: Contents, Pull requests, Metadata), `GITHUB_OWNER`, `GITHUB_REPO`, `FUENTE_DATOS`.
  - Nunca imprimas llaves en logs, en la UI ni en el prompt.
- **Antes de cada merge a `main`:** `npm run build` pasa y el chequeo R2 (§3) sale limpio.

---

## 10. Equipo y reparto

> Equipo de **3 personas**. Cada persona confirma su rol la primera vez que abre este repo con su SI (ver la instrucción al inicio del archivo). Mientras tanto, los roles de A y B son **propuestos** y el encargado técnico puede reasignarlos. En el resto del documento, **"A"** = `jc7c6j4vyc-stack` y **"B"** = `4radM`.

| Persona | Usuario GitHub | Nombre | Rol confirmado | Responsable de (por prioridad) |
|---|---|---|---|---|
| **Líder** | `sinaloa10` | _pendiente_ | ✅ confirmado | **Encargado técnico de todo el proyecto y alineador del producto** (§10.1): dueño de la arquitectura, de los contratos de §7 y de `main`; revisa y aprueba los PRs; decide cualquier cambio de producto, enfoque o prioridades; vigila los hitos del §2 y reasigna trabajo si alguien se atrasa. |
| **A** | `jc7c6j4vyc-stack` (dueño del repo) | Omar Chacón | ✅ confirmado (acepta el propuesto) | **Prio 1:** Next.js + deploy en Vercel en la primera hora (tiene acceso al repo para conectarlo). Luego **Prio 2:** `lib/senales.ts`, `lib/si.ts`, `api/analisis` y la UI del dashboard (panel de la SI protagonista, tarjetas, botón "Actualizar"). Al final: video. |
| **B** | `4radM` | _pendiente_ | ❌ pendiente | **Prio 3:** repo demo `tiendita-demo` (script de historial, ramas, commits fechados, los 5 casos), `lib/fuentes/github.ts` y `respaldo/`. Luego **Prio 4:** skill `reportar` de punta a punta. Además: README, párrafo, chequeo R2 y guion del video. |

Ramas: `lider/<tema>`, `a/<tema>` y `b/<tema>` (o el usuario de GitHub como prefijo).

### 10.1 Alineador del producto (`sinaloa10`)

**Objetivo:** que el producto que se entrega sea el definido en el §2 y no cambie en el camino.

**Solo `sinaloa10` puede cambiar** (o aprobar que otra persona cambie):
- El §2 (enfoque, prioridades, hitos, frase del pitch), el §5 (MVP y lo que queda fuera) y este §10.1.
- Los contratos del §7: esquema de `proyecto.json`, formato de reportes, salida JSON de la SI y casos del demo.
- El stack y la arquitectura del §6.

**Una tarea "cambia el producto" si:**
- Agrega una funcionalidad que no está en el §5, o adelanta una de Prio 5 antes de cerrar las anteriores.
- Quita o debilita alguna de las 4 interpretaciones de la SI (reporte vs evidencia, dependencias, riesgo, ayuda y avisos).
- Cambia el orden de prioridades, un hito o qué se muestra en el video.
- Cambia un esquema o contrato del §7, o los casos del demo.
- Agrega infraestructura o dependencias pesadas (base de datos, auth, colas, otro proveedor).
- Hace que las gráficas o el estilo le quiten protagonismo al panel de la SI.

**Qué hace la SI de cada integrante:**
- Si la tarea **no** cambia el producto (implementar lo acordado, corregir errores, ajustar textos o estilos dentro del alcance): adelante.
- Si **sí** lo cambia y quien pide no es `sinaloa10`: no lo implementa. Le explica a la persona en qué se desvía y le redacta una propuesta corta para `sinaloa10` (qué cambia, por qué y cuánto tiempo cuesta).
- Si una instrucción de otra persona contradice algo que `sinaloa10` ya decidió, gana lo decidido por `sinaloa10`.

**Integración a `main`:**
- Todo entra por PR y lo aprueba `sinaloa10`.
- Excepción para no frenar la entrega: si `sinaloa10` no responde en 15 min y el PR **no** cambia el producto (solo arreglos dentro del área de su autor), el autor puede hacer el merge y avisarle.
- Las decisiones de producto se anotan en el §14 (bitácora) con hora, para que todas las SI las respeten.

**Contrato entre personas:** `lib/tipos.ts`, el esquema de `proyecto.json` y la salida de la SI (§7) se cierran **antes de las 3:15 pm**. Después, cualquier cambio se avisa a todos.

---

## 11. Plan de trabajo (2:30 – 7:00 pm)

| Hora | Bloque | Qué sale | Quién |
|---|---|---|---|
| **2:30 – 3:15** | **Desplegar + contrato** | Next.js en Vercel con URL pública (feo está bien); variables cargadas; `lib/tipos.ts` y esquemas de §7 cerrados | A deploy · B tipos y datos de `respaldo/` |
| **3:15 – 4:00** | **Dashboard leyendo el demo** | B crea `tiendita-demo` con el historial fechado y los casos, y `fuentes/github.ts`; A pinta `proyecto.json` y la actividad (primero desde `respaldo/`, luego desde GitHub) | A + B |
| ✅ **4:00** | **Hito 1** | **URL pública mostrando el proyecto demo leído del repo.** Si no está, todo el equipo se enfoca en esto. | — |
| **4:00 – 5:30** | **Análisis con SI** | `api/analisis` con salida JSON; UI con tarjetas de incongruencias, dependencias, riesgo por fase, ayuda y avisos; botón "Actualizar"; ajustar el prompt hasta que diga las 4 frases clave con los datos demo | A · B empieza `reportar` y README |
| ✅ **5:30** | **Hito 2** | **Análisis con SI funcionando en producción.** | — |
| **5:30 – 6:15** | **`reportar` de punta a punta** | Desde una sesión en `tiendita-demo`, "Luis" reporta (p. ej., termina la API) → push → "Actualizar" → el análisis cambia (Luis ya no bloquea). Ensayar el guion del video. Chequeo R2. | B prueba · A pule y corrige errores |
| ✅ **6:15** | **Hito 3** | **`reportar` probado de punta a punta.** Funcionalidades congeladas. | — |
| **6:15 – 6:45** | **Video, README, párrafo** | Video ≤ 2:00 en YouTube; README final con URL y video; párrafo | A video · B README y párrafo |
| ✅ **6:45** | **Entrega** | Formulario enviado | B |
| 6:45 – 7:00 | Colchón | Solo emergencias | — |

### Guion del video (≤ 2:00)
1. **0:00–0:20 · Problema:** "Nadie sabe cómo va un proyecto hasta que ya se atrasó…"
2. **0:20–1:20 · Demo en la URL pública:** abrir el dashboard → "¿Cómo va el proyecto?" → la SI dice: Ana reporta 80% sin commits en 4 días; Luis bloquea a dos personas; la fase 2 no llega; a quién avisar primero.
3. **1:20–1:45 · Momento clave:** Luis cierra su sesión y su SI ejecuta `reportar` → push → "Actualizar" → el análisis cambia. "Nadie llenó formatos."
4. **1:45–2:00 · Cierre:** la frase del pitch (§2).

---

## 12. Checklist de entrega final

- [ ] Repo **público** en GitHub (este) y repo demo **público**; `main` actualizado.
- [ ] La URL pública de Vercel abre en incógnito y en el celular.
- [ ] El análisis con SI responde **en la URL pública** y muestra incongruencia (Ana), dependencias (Luis bloquea a 2), riesgo de la fase 2, ayuda y avisos (primero la persona).
- [ ] También se ven la tarea vencida y a Carla yendo bien.
- [ ] `reportar` funciona: un push al repo demo cambia el análisis tras "Actualizar".
- [ ] Ningún secreto en el repo ni en el historial (`git log -p | grep -iE "sk-ant|ghp_|github_pat_"` vacío).
- [ ] Chequeo R2: cero "IA"/"AI" en código, UI, README, commits y video.
- [ ] README: problema, solución, URL en vivo, enlace al video, enlace al repo demo, cómo funciona, stack, equipo.
- [ ] Video ≤ 2:00 en YouTube con problema + demo en la URL pública, diciendo "SI" y con la frase del pitch.
- [ ] Párrafo de entrega listo.
- [ ] Todo enviado **a las 6:45 pm**.

### Borrador del párrafo de entrega
> Nadie sabe cómo va un proyecto hasta que ya se atrasó: las tareas viven regadas en chats, repos y hojas, y alguien termina persiguiendo a todos. **Basilick** es un dashboard en vivo donde una Super Intelligence lee el repo del proyecto y lo interpreta: detecta cuando lo reportado no cuadra con la evidencia ("80% pero sin commits en 4 días"), quién está bloqueando a quién, qué fase no va a llegar a su fecha, y quién necesita ayuda, avisando primero a la persona y luego a gerencia. El estado lo alimenta cada integrante sin llenar formatos: su propia sesión de SI reporta sola al cerrar, con commit al repo, que es la única fuente de verdad.

---

## 13. Cómo debe trabajar la SI en este repo

- Lee este archivo al iniciar. Respeta el orden de prioridades y los hitos del §2; si algo va a tardar más de lo planeado, dilo de inmediato.
- Cambios chicos y desplegables. Después de cada avance importante: build, push y verificar en la URL de Vercel.
- No metas dependencias pesadas ni infraestructura extra (sin base de datos, sin auth, sin colas).
- Antes de invertir en gráficas o estilo, pregúntate si eso mejora lo que **dice** la SI. Si no, va al final.
- Ante la duda entre "más funciones" y "que la demo no falle": **que la demo no falle**.
- Ante la duda de si algo cambia el producto: **trátalo como cambio** y llévalo a `sinaloa10` (§10.1).

---

## 14. Bitácora de decisiones de producto

Solo `sinaloa10` agrega entradas (o una SI por instrucción explícita suya). Formato: `HH:MM — decisión — motivo`.

- 28-nov — `sinaloa10` queda como encargado técnico y alineador del producto. El producto es el definido en el §2.
