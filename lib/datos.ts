import type { DatosProyecto } from "./tipos";
import { leerRespaldo } from "./fuentes/respaldo";
import { leerGithub } from "./fuentes/github";

// FUENTE_DATOS=github|respaldo. Si GitHub falla o no está configurado, cae al respaldo.
export async function cargarDatos(): Promise<DatosProyecto> {
  const fuente = (process.env.FUENTE_DATOS ?? "respaldo").toLowerCase();
  if (fuente === "github" && process.env.GITHUB_OWNER && process.env.GITHUB_REPO) {
    try {
      return await leerGithub();
    } catch (e) {
      const datos = await leerRespaldo();
      datos.aviso_fuente = `GitHub falló (${(e as Error).message}); mostrando respaldo local.`;
      return datos;
    }
  }
  const datos = await leerRespaldo();
  if (fuente === "github") datos.aviso_fuente = "FUENTE_DATOS=github pero faltan GITHUB_OWNER/GITHUB_REPO; mostrando respaldo local.";
  return datos;
}
