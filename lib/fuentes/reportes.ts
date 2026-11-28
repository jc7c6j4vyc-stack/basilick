import type { Reporte } from "../tipos";

// Lee un reporte con frontmatter simple (persona, fecha, tareas).
export function parseReporte(archivo: string, texto: string): Reporte {
  const m = texto.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  if (m) {
    for (const linea of m[1].split("\n")) {
      const i = linea.indexOf(":");
      if (i > 0) meta[linea.slice(0, i).trim()] = linea.slice(i + 1).trim();
    }
  }
  const tareas = (meta.tareas ?? "")
    .replace(/[\[\]]/g, "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    archivo,
    persona: meta.persona ?? "",
    fecha: meta.fecha ?? "",
    tareas,
    cuerpo: (m ? m[2] : texto).trim(),
  };
}
