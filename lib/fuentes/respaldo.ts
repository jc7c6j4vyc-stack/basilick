import { promises as fs } from "fs";
import path from "path";
import type { Actividad, DatosProyecto, ProyectoJson } from "../tipos";
import { parseReporte } from "./reportes";

const DIR = path.join(process.cwd(), "respaldo");

export async function leerRespaldo(): Promise<DatosProyecto> {
  const proyecto = JSON.parse(await fs.readFile(path.join(DIR, "proyecto.json"), "utf8")) as ProyectoJson;
  const actividad = JSON.parse(await fs.readFile(path.join(DIR, "actividad.json"), "utf8")) as Actividad;
  let archivos: string[] = [];
  try {
    archivos = (await fs.readdir(path.join(DIR, "reportes"))).filter((f) => f.endsWith(".md"));
  } catch {
    archivos = [];
  }
  const reportes = await Promise.all(
    archivos.sort().map(async (f) => parseReporte(f, await fs.readFile(path.join(DIR, "reportes", f), "utf8")))
  );
  let analisis: DatosProyecto["analisis"] = null;
  try {
    analisis = JSON.parse(await fs.readFile(path.join(DIR, "estado", "analisis.json"), "utf8"));
  } catch {
    analisis = null;
  }
  return { fuente: "respaldo", proyecto, reportes, actividad, analisis };
}
