// Esquema JSON de la salida del motor (§7 de CLAUDE.md). Cambios: solo con aprobación de sinaloa10.
// "evidencia_revisada", "generado" y "commit_analizado" no los escribe la SI: los agrega el motor en código.

const str = { type: "string" } as const;
const lista = (items: object) => ({ type: "array", items }) as const;
const obj = (props: Record<string, object>) => ({
  type: "object",
  additionalProperties: false,
  required: Object.keys(props),
  properties: props,
});

export const ESQUEMA_ANALISIS = obj({
  estado_general: { type: "string", enum: ["en_tiempo", "en_riesgo", "atrasado"] },
  resumen: str,
  incongruencias: lista(obj({ persona: str, tarea: str, reportado: str, evidencia: str, lectura: str })),
  dependencias: lista(obj({ bloquea: str, a: lista(str), tareas: lista(str), impacto: str })),
  riesgo_fases: lista(
    obj({
      fase: str,
      fecha_limite: str,
      probabilidad_a_tiempo: { type: "number" },
      p50: str,
      p85: str,
      proyeccion: str,
      por_que: str,
    })
  ),
  necesitan_ayuda: lista(obj({ persona: str, por_que: str, sugerencia: str })),
  avisos: lista(
    obj({
      orden: { type: "integer" },
      a: str,
      tipo: { type: "string", enum: ["persona", "gerencia"] },
      mensaje: str,
      condicion: str,
    })
  ),
  va_bien: lista(obj({ persona: str, por_que: str })),
}) as unknown as Record<string, unknown>;
