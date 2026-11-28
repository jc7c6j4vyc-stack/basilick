import Anthropic from "@anthropic-ai/sdk";
import type { ProyectoJson, Tarea } from "../lib/tipos";
import { ErrorSI, MODELO_SI } from "./agente";

// "Nuevo proyecto": la SI planea fases (con compuerta) y tareas (con dueño, fecha y dependencias)
// a partir de la meta, las fechas y el equipo. Una sola llamada, salida JSON con esquema.

export interface EntradaPlan {
  nombre: string;
  agencia: string;
  cliente: string;
  meta: string;
  fecha_inicio: string; // AAAA-MM-DD
  fecha_entrega: string; // AAAA-MM-DD
  personas: { nombre: string; github: string; rol: string }[];
}

const str = { type: "string" } as const;
const lista = (items: object) => ({ type: "array", items }) as const;
const obj = (props: Record<string, object>) => ({ type: "object", additionalProperties: false, required: Object.keys(props), properties: props });

const ESQUEMA_PLAN = obj({
  fases: lista(obj({ id: str, nombre: str, fecha_limite: str, compuerta: str })),
  tareas: lista(obj({ id: str, titulo: str, fase: str, dueno: str, fecha_limite: str, bloqueada_por: lista(str) })),
}) as unknown as Record<string, unknown>;

const SISTEMA = `Eres la Super Intelligence (SI) de Basilick. Un gerente de una empresa de desarrollo de software te da la meta de un proyecto, sus fechas y su equipo.
Planea el proyecto como lo haría un líder técnico con experiencia:
- 3 o 4 fases en orden, con ids "f1", "f2"..., fecha_limite dentro del rango del proyecto (la última = fecha de entrega) y una compuerta: un criterio de salida verificable.
- Entre 2 y 4 tareas por persona, repartidas según su rol, con ids cortos "t-..." en minúsculas con guiones, fase existente, fecha_limite dentro de su fase.
- dueno es el id de la persona que te doy. bloqueada_por lista ids de tareas de las que depende (solo dependencias reales; puede ir vacía).
- Títulos concretos de ingeniería (API, pantallas, pruebas, despliegue), en español.
Fechas en formato AAAA-MM-DD. Di siempre "SI" o "Super Intelligence".`;

export function idPersona(nombre: string, github: string): string {
  const base = (github || nombre.split(" ")[0] || "persona").toLowerCase();
  return base.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9-]/g, "").slice(0, 20) || "persona";
}

export async function planearProyecto(e: EntradaPlan): Promise<ProyectoJson> {
  if (!process.env.ANTHROPIC_API_KEY) throw new ErrorSI("Falta ANTHROPIC_API_KEY: la SI no puede planear.", 503);
  const personas = e.personas.map((p) => ({ id: idPersona(p.nombre, p.github), nombre: p.nombre, autor_git: p.nombre, rol: p.rol, github: p.github }));

  const cliente = new Anthropic();
  const r = await cliente.messages.create({
    model: MODELO_SI,
    max_tokens: 8000,
    system: SISTEMA,
    messages: [
      {
        role: "user",
        content: JSON.stringify({
          proyecto: { nombre: e.nombre, cliente: e.cliente, meta: e.meta, fecha_inicio: e.fecha_inicio, fecha_entrega: e.fecha_entrega },
          equipo: personas.map((p) => ({ id: p.id, nombre: p.nombre, rol: p.rol })),
        }),
      },
    ],
    output_config: { effort: "low", format: { type: "json_schema", schema: ESQUEMA_PLAN } },
  });
  if (r.stop_reason === "refusal") throw new ErrorSI("La SI se negó a planear esta solicitud.", 502);
  if (r.stop_reason === "max_tokens") throw new ErrorSI("El plan de la SI se cortó (max_tokens).", 502);

  const texto = r.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("");
  let plan: { fases: ProyectoJson["fases"]; tareas: { id: string; titulo: string; fase: string; dueno: string; fecha_limite: string; bloqueada_por: string[] }[] };
  try {
    plan = JSON.parse(texto);
  } catch {
    throw new ErrorSI("La SI devolvió un plan que no se pudo leer.", 502);
  }

  const ids = new Set(plan.tareas.map((t) => t.id));
  const tareas: Tarea[] = plan.tareas.map((t) => ({
    id: t.id,
    titulo: t.titulo,
    fase: t.fase,
    dueno: t.dueno,
    fecha_limite: t.fecha_limite,
    estado: "pendiente",
    avance: 0,
    bloqueada_por: t.bloqueada_por.filter((x) => ids.has(x) && x !== t.id),
    nota_bloqueo: null,
    evidencia: { rama: `${t.dueno}/${t.id.replace(/^t-/, "")}`, pr: null },
    ultimo_reporte: e.fecha_inicio,
  }));

  return {
    proyecto: {
      id: e.nombre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40),
      nombre: e.nombre,
      agencia: e.agencia,
      cliente: e.cliente,
      meta: e.meta,
      fecha_inicio: e.fecha_inicio,
      fecha_entrega: e.fecha_entrega,
    },
    fases: plan.fases,
    personas: personas.map(({ github: _g, ...p }) => p),
    tareas,
  };
}
