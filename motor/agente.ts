import Anthropic from "@anthropic-ai/sdk";
import type { AnalisisSI, DatosProyecto } from "../lib/tipos";
import type { Senales } from "./senales";
import type { FuenteEvidencia } from "./evidencia";
import { ESQUEMA_ANALISIS } from "./esquema";
import { HERRAMIENTAS, ejecutarHerramienta, type EvidenciaRevisada } from "./herramientas";

// El motor de Basilick: un agente de SI que investiga el repo con herramientas y entrega su interpretación.

// Modelo configurable sin tocar código. Por defecto Sonnet 5.5 (decisión de costo, bitácora 16:45).
export const MODELO_SI = process.env.MODELO_SI || "claude-sonnet-5-5";
const MAX_RONDAS = 4; // rondas de herramientas antes de exigir la respuesta final (cuida el saldo)

export class ErrorSI extends Error {
  constructor(message: string, public status: number = 500) {
    super(message);
  }
}

const SISTEMA = `Eres el motor de Basilick, la Super Intelligence (SI) de un repositorio inteligente.
En este repositorio trabajan las SI de cada desarrollador: cada una reporta sola al cerrar sesión (proyecto.json y reportes/).
Tu trabajo es leer el repo como un auditor y dejar una interpretación que luego leen la SI de cada persona (avisos) y gerencia.

Recibes: el plan (proyecto.json), los reportes, un resumen de la actividad de git y señales ya calculadas en código
(días sin commits, quién bloquea a quién, y por fase la probabilidad de llegar a tiempo calculada con Monte Carlo).

Investiga con las herramientas antes de concluir:
- ver_commits en las ramas de las tareas sospechosas (avance alto, vencidas, bloqueadoras) y en las de quien parece ir bien.
- leer_diff en commits clave para juzgar si el trabajo corresponde a la tarea reportada; no basta con contar commits.
- ver_pr y leer_reporte cuando ayuden a confirmar o descartar.
Pide varias herramientas a la vez cuando sean independientes. Sé eficiente: no revises lo que no cambia la conclusión.

Al terminar, entrega el análisis con el esquema JSON, en español claro y directo:
1. incongruencias: avance reportado que la evidencia no respalda (p. ej. "Ana reporta 80% pero no hay commits ni PR en 4 días"), o commits que no son de la tarea.
2. dependencias: quién bloquea a quién y a cuántas personas (p. ej. "Luis está bloqueando a dos personas").
3. riesgo_fases: para fases en riesgo, copia probabilidad_a_tiempo, p50 y p85 de las señales (proyeccion = p50) y explica por qué.
4. necesitan_ayuda y avisos: primero a la persona (tipo "persona", escrito en segunda persona, dirigido a ella y a su SI, con la acción concreta), después a gerencia con condición (p. ej. "si en 24 h no hay movimiento").
5. va_bien: quién va bien y por qué.

Reglas:
- Solo afirma lo que respalda la evidencia que consultaste o recibiste. Cita sha, fechas, ramas y PRs. Si no hay evidencia, dilo.
- Usa ids de persona ("ana"), de tarea ("t-checkout") y de fase ("f2"). Fechas AAAA-MM-DD. En avisos.a usa el id de la persona o "gerencia".
- En condicion escribe "" si el aviso no tiene condición. Si no hay probabilidad para una fase, usa -1 y "" en las fechas.
- avisos en orden 1, 2, 3...: los de una persona antes que su aviso a gerencia.
- El resumen son 2 o 3 frases para gerencia.
- Llámate siempre "SI" o "Super Intelligence". Nunca uses otra sigla.`;

export interface ResultadoMotor {
  analisis: AnalisisSI;
  evidencia_revisada: EvidenciaRevisada[];
  rondas: number;
}

function resumenActividad(datos: DatosProyecto) {
  // Resumen compacto: el detalle lo pide la SI con herramientas.
  return {
    ramas: datos.actividad.ramas.map((r) => ({
      rama: r.rama,
      existe: r.existe,
      commits: r.commits.length,
      ultimo: r.commits[0] ? { sha: r.commits[0].sha, fecha: r.commits[0].fecha, mensaje: r.commits[0].mensaje } : null,
    })),
    prs: datos.actividad.prs,
  };
}

export async function ejecutarMotor(
  datos: DatosProyecto,
  senales: Senales,
  fuente: FuenteEvidencia,
  alRevisar?: (e: EvidenciaRevisada) => void
): Promise<ResultadoMotor> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new ErrorSI("Falta ANTHROPIC_API_KEY: el motor de SI no está disponible. Las señales siguen visibles.", 503);
  }
  const cliente = new Anthropic();
  const evidencia: EvidenciaRevisada[] = [];

  const contexto = {
    hoy: senales.hoy,
    fuente_evidencia: fuente.nombre,
    proyecto: datos.proyecto,
    reportes: datos.reportes.map((r) => ({ persona: r.persona, fecha: r.fecha, tareas: r.tareas })),
    actividad_resumen: resumenActividad(datos),
    senales_calculadas: senales,
  };

  const mensajes: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Estado del repo (JSON):\n${JSON.stringify(contexto)}\n\nInvestiga con las herramientas y entrega el análisis.`,
    },
  ];

  for (let ronda = 1; ; ronda++) {
    const respuesta = await cliente.messages.create({
      model: MODELO_SI,
      max_tokens: 16000,
      system: SISTEMA,
      tools: HERRAMIENTAS,
      messages: mensajes,
      output_config: { effort: "medium", format: { type: "json_schema", schema: ESQUEMA_ANALISIS } },
      // Caché de prompt: el prefijo (sistema, herramientas, contexto y rondas previas) se cobra a fracción en cada ronda.
      cache_control: { type: "ephemeral" },
    });

    if (respuesta.stop_reason === "refusal") throw new ErrorSI("La SI se negó a responder esta solicitud.", 502);
    if (respuesta.stop_reason === "max_tokens") throw new ErrorSI("La respuesta de la SI se cortó (max_tokens).", 502);

    if (respuesta.stop_reason === "tool_use") {
      mensajes.push({ role: "assistant", content: respuesta.content });
      const usos = respuesta.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
      const resultados = await Promise.all(
        usos.map(async (u): Promise<Anthropic.ToolResultBlockParam> => {
          try {
            const { resultado, registro } = await ejecutarHerramienta(u.name, u.input as Record<string, unknown>, fuente, datos);
            evidencia.push(registro);
            alRevisar?.(registro);
            return { type: "tool_result", tool_use_id: u.id, content: resultado };
          } catch (e) {
            return { type: "tool_result", tool_use_id: u.id, content: `Error: ${(e as Error).message}`, is_error: true };
          }
        })
      );
      const contenido: Anthropic.ContentBlockParam[] = [...resultados];
      if (ronda >= MAX_RONDAS) {
        contenido.push({ type: "text", text: "Se acabó el presupuesto de herramientas. Entrega ya el análisis final con lo que tienes." });
      }
      mensajes.push({ role: "user", content: contenido });
      if (ronda > MAX_RONDAS + 1) throw new ErrorSI("La SI no terminó su investigación a tiempo.", 504);
      continue;
    }

    const texto = respuesta.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");
    try {
      return { analisis: JSON.parse(texto) as AnalisisSI, evidencia_revisada: evidencia, rondas: ronda };
    } catch {
      throw new ErrorSI("La SI devolvió un JSON que no se pudo leer.", 502);
    }
  }
}
