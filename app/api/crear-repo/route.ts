import { NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import type { ProyectoJson } from "@/lib/tipos";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

// POST { repo, proyecto, colaboradores }: crea el repo inteligente desde la plantilla y sube el plan.
// Requiere en Vercel: GITHUB_TOKEN_CREAR (fine-grained: Administration y Contents de escritura en la cuenta),
// PLANTILLA_REPO (owner/repo marcado como template; por defecto jc7c6j4vyc-stack/basilick-plantilla)
// y CREAR_EN_OWNER (cuenta donde se crean los repos; por defecto jc7c6j4vyc-stack).
export async function POST(req: Request) {
  const { repo, proyecto, colaboradores } = (await req.json().catch(() => ({}))) as {
    repo?: string;
    proyecto?: ProyectoJson;
    colaboradores?: string[];
  };
  const nombre = (repo ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  if (!nombre || !proyecto) return NextResponse.json({ ok: false, error: "Faltan el nombre del repo o el plan." }, { status: 400 });

  const [plantillaOwner, plantillaRepo] = (process.env.PLANTILLA_REPO ?? "jc7c6j4vyc-stack/basilick-plantilla").split("/");
  const owner = process.env.CREAR_EN_OWNER ?? "jc7c6j4vyc-stack";
  const token = process.env.GITHUB_TOKEN_CREAR;
  if (!token) {
    return NextResponse.json(
      {
        ok: false,
        manual: true,
        error: "Este despliegue no tiene permiso para crear repos (falta GITHUB_TOKEN_CREAR).",
        pasos: [
          `Abre https://github.com/${plantillaOwner}/${plantillaRepo} y pulsa "Use this template".`,
          `Nómbralo ${nombre} y créalo.`,
          "Reemplaza proyecto.json con el plan que generó la SI (botón Descargar).",
          "Carga ANTHROPIC_API_KEY como secreto de Actions e invita a tu equipo.",
        ],
      },
      { status: 501 }
    );
  }

  const gh = new Octokit({ auth: token });
  try {
    await gh.repos.createUsingTemplate({
      template_owner: plantillaOwner,
      template_repo: plantillaRepo,
      owner,
      name: nombre,
      description: `${proyecto.proyecto.nombre} · repositorio inteligente (Basilick)`,
      private: false,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: `GitHub no pudo crear el repo: ${(e as Error).message}` }, { status: 502 });
  }

  // El repo generado tarda unos segundos en tener su primer commit: reintenta la escritura del plan.
  const contenido = Buffer.from(JSON.stringify(proyecto, null, 2) + "\n", "utf8").toString("base64");
  let subido = false;
  for (let i = 0; i < 8 && !subido; i++) {
    try {
      let sha: string | undefined;
      try {
        const r = await gh.repos.getContent({ owner, repo: nombre, path: "proyecto.json" });
        sha = (r.data as { sha?: string }).sha;
      } catch {
        sha = undefined;
      }
      await gh.repos.createOrUpdateFileContents({
        owner,
        repo: nombre,
        path: "proyecto.json",
        message: "planea el proyecto con la SI de Basilick",
        content: contenido,
        sha,
      });
      subido = true;
    } catch {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  const invitados: string[] = [];
  for (const u of (colaboradores ?? []).filter(Boolean).slice(0, 10)) {
    try {
      await gh.repos.addCollaborator({ owner, repo: nombre, username: u, permission: "push" });
      invitados.push(u);
    } catch {
      /* usuario inexistente o sin permiso: se omite */
    }
  }

  return NextResponse.json({
    ok: true,
    url: `https://github.com/${owner}/${nombre}`,
    plan_subido: subido,
    invitados,
    siguiente: "Carga ANTHROPIC_API_KEY en Settings → Secrets and variables → Actions del repo nuevo. Cada integrante clona el repo y abre su sesión de SI: mi-trabajo le dice qué le toca.",
  });
}
