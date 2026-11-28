import { Octokit } from "@octokit/rest";
import type { Actividad, DatosProyecto, PrInfo, ProyectoJson, RamaActividad } from "../tipos";
import { parseReporte } from "./reportes";

// Lee el repo demo vía Octokit. Versión mínima de A para el hito 1; B (4radM) puede reemplazarla.
export async function leerGithub(): Promise<DatosProyecto> {
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  if (!owner || !repo) throw new Error("Faltan GITHUB_OWNER o GITHUB_REPO");

  const octokit = new Octokit({
    auth: process.env.GITHUB_TOKEN || undefined,
    request: { fetch: (url: string, opts: RequestInit) => fetch(url, { ...opts, cache: "no-store" }) },
  });

  const leerArchivo = async (p: string): Promise<string> => {
    const r = await octokit.repos.getContent({ owner, repo, path: p });
    const d = r.data as { content?: string; encoding?: string };
    if (!d.content) throw new Error(`No se pudo leer ${p}`);
    return Buffer.from(d.content, "base64").toString("utf8");
  };

  const proyecto = JSON.parse(await leerArchivo("proyecto.json")) as ProyectoJson;

  // Reportes
  let nombres: string[] = [];
  try {
    const r = await octokit.repos.getContent({ owner, repo, path: "reportes" });
    if (Array.isArray(r.data)) nombres = r.data.filter((f) => f.name.endsWith(".md")).map((f) => f.name);
  } catch {
    nombres = [];
  }
  const reportes = await Promise.all(
    nombres.sort().map(async (n) => parseReporte(n, await leerArchivo(`reportes/${n}`)))
  );

  // Commits por rama de cada tarea
  const ramasUnicas = Array.from(new Set(proyecto.tareas.map((t) => t.evidencia?.rama).filter(Boolean)));
  const ramas: RamaActividad[] = await Promise.all(
    ramasUnicas.map(async (rama): Promise<RamaActividad> => {
      try {
        const r = await octokit.repos.listCommits({ owner, repo, sha: rama, per_page: 30 });
        return {
          rama,
          existe: true,
          commits: r.data.map((c) => ({
            sha: c.sha.slice(0, 7),
            autor: c.commit.author?.name ?? c.author?.login ?? "desconocido",
            fecha: c.commit.author?.date ?? c.commit.committer?.date ?? "",
            mensaje: (c.commit.message ?? "").split("\n")[0],
          })),
        };
      } catch {
        return { rama, existe: false, commits: [] };
      }
    })
  );

  // PRs
  const prsResp = await octokit.pulls.list({ owner, repo, state: "all", per_page: 50 });
  const prs: PrInfo[] = prsResp.data.map((p) => ({
    numero: p.number,
    titulo: p.title,
    rama: p.head.ref,
    estado: p.merged_at ? "merged" : (p.state as "open" | "closed"),
    autor: p.user?.login ?? "",
    creado: p.created_at,
  }));

  const actividad: Actividad = { generado: new Date().toISOString(), ramas, prs };

  // Último análisis que dejó el motor en el repo (no gasta saldo: solo se lee).
  let analisis: DatosProyecto["analisis"] = null;
  try {
    analisis = JSON.parse(await leerArchivo("estado/analisis.json"));
  } catch {
    analisis = null;
  }
  return { fuente: "github", proyecto, reportes, actividad, analisis };
}
