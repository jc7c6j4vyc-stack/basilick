import { Octokit } from "@octokit/rest";
import { promises as fs } from "fs";
import path from "path";
import type { DatosProyecto } from "../lib/tipos";

// De dónde sacan evidencia las herramientas del motor.
// - github: el repo real (en la GitHub Action o desde el dashboard).
// - respaldo: la copia local en respaldo/ (sin red). Los diffs se buscan en respaldo/diffs/<sha>.patch.

export interface CommitDetalle {
  sha: string;
  autor: string;
  fecha: string;
  mensaje: string;
  archivos: { archivo: string; cambios: number; parche: string }[];
}

export interface PrDetalle {
  numero: number;
  titulo: string;
  rama: string;
  estado: string;
  autor: string;
  creado: string;
  actualizado: string;
  commits: number;
  revisiones: number;
  descripcion: string;
}

export interface FuenteEvidencia {
  nombre: "github" | "respaldo";
  commits(rama: string): Promise<{ sha: string; autor: string; fecha: string; mensaje: string }[] | null>;
  diff(sha: string): Promise<CommitDetalle | null>;
  pr(numero: number): Promise<PrDetalle | null>;
}

const MAX_PARCHE = 2500; // caracteres por archivo: suficiente para juzgar, sin llenar el contexto

export function fuenteGithub(owner: string, repo: string, token?: string): FuenteEvidencia {
  const octokit = new Octokit({
    auth: token || undefined,
    request: { fetch: (url: string, opts: RequestInit) => fetch(url, { ...opts, cache: "no-store" }) },
  });
  return {
    nombre: "github",
    async commits(rama) {
      try {
        const r = await octokit.repos.listCommits({ owner, repo, sha: rama, per_page: 30 });
        return r.data.map((c) => ({
          sha: c.sha.slice(0, 7),
          autor: c.commit.author?.name ?? c.author?.login ?? "desconocido",
          fecha: c.commit.author?.date ?? "",
          mensaje: (c.commit.message ?? "").split("\n")[0],
        }));
      } catch {
        return null; // la rama no existe
      }
    },
    async diff(sha) {
      try {
        const r = await octokit.repos.getCommit({ owner, repo, ref: sha });
        return {
          sha: r.data.sha.slice(0, 7),
          autor: r.data.commit.author?.name ?? "desconocido",
          fecha: r.data.commit.author?.date ?? "",
          mensaje: r.data.commit.message ?? "",
          archivos: (r.data.files ?? []).slice(0, 15).map((f) => ({
            archivo: f.filename,
            cambios: f.changes,
            parche: (f.patch ?? "").slice(0, MAX_PARCHE),
          })),
        };
      } catch {
        return null;
      }
    },
    async pr(numero) {
      try {
        const [p, rev] = await Promise.all([
          octokit.pulls.get({ owner, repo, pull_number: numero }),
          octokit.pulls.listReviews({ owner, repo, pull_number: numero }),
        ]);
        return {
          numero,
          titulo: p.data.title,
          rama: p.data.head.ref,
          estado: p.data.merged_at ? "merged" : p.data.state,
          autor: p.data.user?.login ?? "",
          creado: p.data.created_at,
          actualizado: p.data.updated_at,
          commits: p.data.commits,
          revisiones: rev.data.length,
          descripcion: (p.data.body ?? "").slice(0, 1500),
        };
      } catch {
        return null;
      }
    },
  };
}

export function fuenteRespaldo(datos: DatosProyecto, dir = path.join(process.cwd(), "respaldo")): FuenteEvidencia {
  return {
    nombre: "respaldo",
    async commits(rama) {
      const r = datos.actividad.ramas.find((x) => x.rama === rama);
      return r && r.existe ? r.commits : null;
    },
    async diff(sha) {
      const c = datos.actividad.ramas.flatMap((r) => r.commits).find((x) => x.sha.startsWith(sha) || sha.startsWith(x.sha));
      if (!c) return null;
      let parche = "";
      try {
        parche = (await fs.readFile(path.join(dir, "diffs", `${c.sha}.patch`), "utf8")).slice(0, MAX_PARCHE * 3);
      } catch {
        parche = "(el respaldo no guarda el diff de este commit; juzga solo por el mensaje)";
      }
      return { ...c, archivos: [{ archivo: "(respaldo)", cambios: 0, parche }] };
    },
    async pr(numero) {
      const p = datos.actividad.prs.find((x) => x.numero === numero);
      if (!p) return null;
      return { ...p, actualizado: p.creado, commits: 0, revisiones: 0, descripcion: "" };
    },
  };
}

// Elige la fuente según los datos cargados y el entorno.
export function fuenteParaDatos(datos: DatosProyecto): FuenteEvidencia {
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  if (datos.fuente === "github" && owner && repo) return fuenteGithub(owner, repo, process.env.GITHUB_TOKEN);
  return fuenteRespaldo(datos);
}
