import Anthropic from "@anthropic-ai/sdk";
import type { AnalisisSI, DatosProyecto } from "./tipos";
import type { Senales } from "./senales";

// Modelo definido en el §6 de CLAUDE.md
export const MODELO_SI = "claude-opus-5-5";

export class ErrorSI extends Error {
  constructor(message: string, public status: number = 500) {
    super(message);
  }
}

const str = { type: "string" } as const;

// Esquema JSON de la salida (§7)
export const ESQUEMA_ANALISIS = {
  type: "object",
  additionalProperties: false,
  required: ["estado_general", "resumen", "incongruencias", "dependencias", "riesgo_fases", "necesitan_ayuda", "avisos", "va_bien"],
  properties: {
    estado_general: { type: "string", enum: ["en_tiempo", "en_riesgo", "atrasado"] },
    resumen: str,
    incongruencias: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["persona", "tarea", "reportado", "evidencia", "lectura"],
        properties: { persona: str, tarea: str, reportado: str, evidencia: str, lectura: str },
      },
    },
    dependencias: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["bloquea", "a", "tareas", "impacto"],
        properties: { bloquea: str, a: { type: "array", items: str }, tareas: { type: "array", items: str }, impacto: str },
      },
    },
    riesgo_fases: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["fase", "fecha_limite", "proyeccion", "por_que"],
        properties: { fase: str, fecha_limite: str, proyeccion: str, por_que: str },
      },
    },
    necesitan_ayuda: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["persona", "por_que", "sugerencia"],
        properties: { persona: str, por_que: str, sugerencia: str },
      },
    },
    avisos: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["orden", "a", "tipo", "mensaje"],
        properties: {
          orden: { type: "integer" },
          a: str,
          tipo: { type: "string", enum: ["persona", "gerencia"] },
          mensaje: str,
          condicion: str,
        },
      },
    },
    va_bien: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["persona", "por_que"],
        properties: { persona: str, por_que: str },
      },
    },
  },
} as const;

const SISTEMA = `Eres la Super Intelligence (SI) de Basilick, un dashboard para gerencia que dice cómo va un proyecto sin preguntarle a nadie.
Recibes el plan y estado del proyecto (proyecto.json), los reportes de cada persona, la actividad real de GitHub (commits por rama, PRs) y señales ya calculadas.
Tu trabajo es interpretar, en español claro y directo, cuatro cosas:
1. Reporte vs evidencia: quién reporta un avance que los commits, PRs y ramas no respaldan (p. ej. "Ana reporta 80% pero no hay commits ni PR en 4 días").
2. Dependencias: quién bloquea a quién y a cuántas personas (p. ej. "Luis está bloqueando a dos personas").
3. Riesgo por fase: qué fase no llega a su fecha al ritmo actual, con la proyección.
4. Quién necesita ayuda y a quién avisar: siempre primero a la persona y después, con condición (p. ej. "si en 24 h no hay movimiento"), a gerencia.
También di quién va bien y por qué.
Reglas:
- Solo afirma lo que respaldan los datos recibidos. Cita commits (sha), fechas, ramas y PRs. Si no hay evidencia de algo, dilo.
- En los campos persona, bloquea, a y va_bien usa el id de la persona (p. ej. "ana"); en avisos.a usa el id de la persona o "gerencia".
- En tarea usa el id de la tarea; en fase el id de la fase. Fechas en AAAA-MM-DD.
- Ordena avisos con orden 1, 2, 3...: los de tipo "persona" antes que su aviso a "gerencia".
- El resumen son 2 o 3 frases para gerencia.
- Llámate siempre "SI" o "Super Intelligence".`;

export async function analizarConSI(datos: DatosProyecto, senales: Senales): Promise<AnalisisSI> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new ErrorSI("Falta ANTHROPIC_API_KEY en el servidor: el análisis con SI no está disponible. Las señales siguen visibles.", 503);
  }
  const cliente = new Anthropic();

  const contexto = {
    hoy: senales.hoy,
    proyecto: datos.proyecto,
    reportes: datos.reportes,
    actividad_github: datos.actividad,
    senales_calculadas: senales,
  };

  const respuesta = await cliente.messages.create({
    model: MODELO_SI,
    max_tokens: 16000,
    system: SISTEMA,
    messages: [
      {
        role: "user",
        content: `Datos del proyecto (JSON):\n${JSON.stringify(contexto)}\n\n¿Cómo va el proyecto? Devuelve la interpretación con el esquema indicado.`,
      },
    ],
    output_config: { format: { type: "json_schema", schema: ESQUEMA_ANALISIS as unknown as Record<string, unknown> } },
  });

  if (respuesta.stop_reason === "refusal") throw new ErrorSI("La SI se negó a responder esta solicitud.", 502);
  if (respuesta.stop_reason === "max_tokens") throw new ErrorSI("La respuesta de la SI se cortó (max_tokens).", 502);

  const texto = respuesta.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  try {
    return JSON.parse(texto) as AnalisisSI;
  } catch {
    throw new ErrorSI("La SI devolvió un JSON que no se pudo leer.", 502);
  }
}
