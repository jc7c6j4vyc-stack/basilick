import type Anthropic from "@anthropic-ai/sdk";
import type { DatosProyecto } from "../lib/tipos";
import type { FuenteEvidencia } from "./evidencia";

// Las 4 herramientas con las que el motor investiga el repo, como lo haría un auditor.
// Cada llamada queda registrada en "evidencia_revisada" para que gerencia vea en qué se basó la SI.

export interface EvidenciaRevisada {
  herramienta: string;
  objetivo: string;
  hallazgo: string;
}

const objeto = (props: Record<string, unknown>, requeridos: string[]) => ({
  type: "object" as const,
  properties: props,
  required: requeridos,
  additionalProperties: false,
});

export const HERRAMIENTAS: Anthropic.Tool[] = [
  {
    name: "ver_commits",
    description:
      "Lista los commits de una rama (sha, autor, fecha, mensaje), del más reciente al más antiguo. Úsala para saber si hay evidencia de trabajo en la rama de una tarea y desde cuándo no se mueve. Devuelve 'la rama no existe' si no hay rama.",
    input_schema: objeto({ rama: { type: "string", description: "Nombre de la rama, p. ej. ana/checkout" } }, ["rama"]),
    strict: true,
  },
  {
    name: "leer_diff",
    description:
      "Lee qué cambió en un commit: archivos y fragmento del parche. Úsala para juzgar si los commits de verdad corresponden a la tarea reportada (no solo contarlos).",
    input_schema: objeto({ sha: { type: "string", description: "SHA del commit (7 caracteres basta)" } }, ["sha"]),
    strict: true,
  },
  {
    name: "ver_pr",
    description: "Detalle de un pull request: estado, fechas, número de commits y de revisiones. Úsala para ver si un PR está estancado.",
    input_schema: objeto({ numero: { type: "integer", description: "Número del PR" } }, ["numero"]),
    strict: true,
  },
  {
    name: "leer_reporte",
    description: "Devuelve los reportes de una persona (los más recientes primero): lo que dijo que hizo, qué sigue y sus bloqueos.",
    input_schema: objeto({ persona: { type: "string", description: "Id de la persona, p. ej. ana" } }, ["persona"]),
    strict: true,
  },
];

export async function ejecutarHerramienta(
  nombre: string,
  entrada: Record<string, unknown>,
  fuente: FuenteEvidencia,
  datos: DatosProyecto
): Promise<{ resultado: string; registro: EvidenciaRevisada }> {
  switch (nombre) {
    case "ver_commits": {
      const rama = String(entrada.rama ?? "");
      const cs = await fuente.commits(rama);
      if (!cs) return { resultado: `La rama ${rama} no existe.`, registro: { herramienta: nombre, objetivo: rama, hallazgo: "la rama no existe" } };
      const ultimo = cs[0];
      return {
        resultado: JSON.stringify(cs.slice(0, 20)),
        registro: {
          herramienta: nombre,
          objetivo: rama,
          hallazgo: cs.length ? `${cs.length} commits; último ${ultimo.sha} el ${ultimo.fecha.slice(0, 10)}` : "sin commits",
        },
      };
    }
    case "leer_diff": {
      const sha = String(entrada.sha ?? "");
      const d = await fuente.diff(sha);
      if (!d) return { resultado: `No se encontró el commit ${sha}.`, registro: { herramienta: nombre, objetivo: sha, hallazgo: "no encontrado" } };
      return {
        resultado: JSON.stringify(d),
        registro: {
          herramienta: nombre,
          objetivo: `${d.sha} (${d.mensaje.split("\n")[0]})`,
          hallazgo: d.archivos.map((a) => a.archivo).slice(0, 5).join(", ") || "sin archivos",
        },
      };
    }
    case "ver_pr": {
      const numero = Number(entrada.numero);
      const p = await fuente.pr(numero);
      if (!p) return { resultado: `No existe el PR #${numero}.`, registro: { herramienta: nombre, objetivo: `#${numero}`, hallazgo: "no existe" } };
      return {
        resultado: JSON.stringify(p),
        registro: { herramienta: nombre, objetivo: `#${numero} ${p.titulo}`, hallazgo: `${p.estado}, ${p.revisiones} revisiones, actualizado ${p.actualizado.slice(0, 10)}` },
      };
    }
    case "leer_reporte": {
      const persona = String(entrada.persona ?? "");
      const rs = datos.reportes.filter((r) => r.persona === persona).sort((a, b) => b.fecha.localeCompare(a.fecha));
      return {
        resultado: rs.length ? JSON.stringify(rs.slice(0, 3)) : `No hay reportes de ${persona}.`,
        registro: { herramienta: nombre, objetivo: persona, hallazgo: rs.length ? `${rs.length} reportes; último ${rs[0].fecha}` : "sin reportes" },
      };
    }
    default:
      return { resultado: `Herramienta desconocida: ${nombre}`, registro: { herramienta: nombre, objetivo: "-", hallazgo: "desconocida" } };
  }
}
