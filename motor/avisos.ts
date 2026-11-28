import type { AnalisisSI, ProyectoJson } from "../lib/tipos";

// Convierte el análisis en avisos/<persona>.md: un archivo por persona, dirigido a ella y a su SI.
// La SI de cada persona lo lee al abrir sesión con el skill mi-trabajo.

export function generarAvisos(analisis: AnalisisSI, proyecto: ProyectoJson, generado: string): Record<string, string> {
  const archivos: Record<string, string> = {};
  for (const p of proyecto.personas) {
    const avisos = analisis.avisos.filter((a) => a.tipo === "persona" && a.a === p.id).sort((x, y) => x.orden - y.orden);
    const incong = analisis.incongruencias.filter((i) => i.persona === p.id);
    const ayuda = analisis.necesitan_ayuda.find((n) => n.persona === p.id);
    const bien = analisis.va_bien.find((v) => v.persona === p.id);
    const prioridad = incong.length || ayuda ? "alta" : avisos.length ? "normal" : "baja";

    const lineas: string[] = [];
    for (const a of avisos) lineas.push(`- ${a.mensaje}`);
    for (const i of incong) {
      if (!avisos.some((a) => a.mensaje.includes(i.tarea))) lineas.push(`- ${i.tarea}: reportas ${i.reportado}, pero ${i.evidencia}. ${i.lectura}`);
    }
    if (ayuda) lineas.push(`- Sugerencia: ${ayuda.sugerencia}`);
    if (!lineas.length) lineas.push(bien ? `- Sin pendientes del repo. Vas bien: ${bien.por_que}` : "- Sin avisos por ahora.");

    archivos[p.id] = [
      "---",
      `para: ${p.id}`,
      `generado: ${generado}`,
      `prioridad: ${prioridad}`,
      "---",
      `# Avisos del repo para ${p.nombre}`,
      "",
      ...lineas,
      "",
    ].join("\n");
  }
  return archivos;
}
