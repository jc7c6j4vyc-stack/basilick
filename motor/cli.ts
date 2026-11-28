// Entrada del motor para la GitHub Action del repo inteligente.
// Uso: npx tsx motor/cli.ts --dir <carpeta del repo analizado>
// Variables: ANTHROPIC_API_KEY, GITHUB_TOKEN, GITHUB_REPOSITORY (owner/repo; la Action la define sola),
//            GITHUB_SHA (opcional). Escribe <dir>/estado/analisis.json y <dir>/avisos/<persona>.md.
// El commit y el push los hace el workflow, no este script.

import { promises as fs } from "fs";
import path from "path";
import { leerGithub } from "../lib/fuentes/github";
import { calcularSenales } from "./senales";
import { fuenteGithub } from "./evidencia";
import { ejecutarMotor, MODELO_SI } from "./agente";
import { generarAvisos } from "./avisos";

async function main() {
  const i = process.argv.indexOf("--dir");
  const dir = path.resolve(i > 0 ? process.argv[i + 1] : ".");

  const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? `${process.env.GITHUB_OWNER ?? ""}/${process.env.GITHUB_REPO ?? ""}`).split("/");
  if (!owner || !repo) throw new Error("Falta GITHUB_REPOSITORY (owner/repo).");
  process.env.GITHUB_OWNER = owner;
  process.env.GITHUB_REPO = repo;

  console.log(`Basilick · motor de SI analizando ${owner}/${repo}`);
  const datos = await leerGithub();
  const senales = calcularSenales(datos);
  const fuente = fuenteGithub(owner, repo, process.env.GITHUB_TOKEN);

  const { analisis, evidencia_revisada, rondas } = await ejecutarMotor(datos, senales, fuente, (e) =>
    console.log(`  · ${e.herramienta} ${e.objetivo} → ${e.hallazgo}`)
  );

  const generado = new Date().toISOString();
  const salida = {
    generado,
    commit_analizado: (process.env.GITHUB_SHA ?? "").slice(0, 7),
    modelo: MODELO_SI,
    rondas,
    ...analisis,
    evidencia_revisada,
    senales,
  };

  await fs.mkdir(path.join(dir, "estado"), { recursive: true });
  await fs.writeFile(path.join(dir, "estado", "analisis.json"), JSON.stringify(salida, null, 2) + "\n", "utf8");

  await fs.mkdir(path.join(dir, "avisos"), { recursive: true });
  for (const [persona, md] of Object.entries(generarAvisos(analisis, datos.proyecto, generado))) {
    await fs.writeFile(path.join(dir, "avisos", `${persona}.md`), md, "utf8");
  }

  console.log(`Listo: ${analisis.estado_general}. ${evidencia_revisada.length} evidencias revisadas en ${rondas} rondas.`);
  console.log(analisis.resumen);
}

main().catch((e) => {
  console.error(`El motor falló: ${(e as Error).message}`);
  process.exit(1);
});
