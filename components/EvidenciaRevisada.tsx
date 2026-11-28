import { FileDiff, FileText, GitCommit, GitPullRequest, Search, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Ícono por herramienta del motor (motor/herramientas.ts); Search si no se reconoce.
const ICONOS: Record<string, LucideIcon> = {
  ver_commits: GitCommit,
  leer_diff: FileDiff,
  ver_pr: GitPullRequest,
  leer_reporte: FileText,
};

type Item = { herramienta: string; objetivo: string; hallazgo: string };

function Paso({ e, ultimo }: { e: Item; ultimo: boolean }) {
  const Icono = ICONOS[e.herramienta] ?? Search;
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      {!ultimo && <span className="absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-px bg-bk-border" aria-hidden />}
      <span className="z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-bk-border bg-bk-surface-2 text-bk-info">
        <Icono className="h-3.5 w-3.5" aria-hidden />
      </span>
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="border-bk-border bg-bk-surface-2 font-mono text-xs font-medium text-zinc-200 shadow-none hover:bg-bk-surface-2">
            {e.herramienta}
          </Badge>
          <span className="break-all font-mono text-xs text-bk-muted">{e.objetivo}</span>
        </div>
        <p className="text-sm text-zinc-200">{e.hallazgo}</p>
      </div>
    </li>
  );
}

const VISIBLES = 4;

export default function EvidenciaRevisada({ items, rondas }: { items?: Item[]; rondas?: number }) {
  if (!items || items.length === 0) return null;
  const primeros = items.slice(0, VISIBLES);
  const resto = items.slice(VISIBLES);
  return (
    <section className="rounded-xl border border-bk-border bg-bk-surface p-5">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-medium text-bk-text">
        <Search className="h-4 w-4 text-bk-info" aria-hidden />
        Evidencia revisada{rondas ? ` · ${rondas} rondas` : ""}
        <span className="font-mono text-xs font-normal text-bk-muted">{items.length} pasos</span>
      </h3>
      <ol>
        {primeros.map((e, k) => (
          <Paso key={k} e={e} ultimo={k === primeros.length - 1 && resto.length === 0} />
        ))}
      </ol>
      {resto.length > 0 && (
        <details className="group mt-3">
          <summary className="cursor-pointer select-none text-xs font-medium text-bk-brand hover:underline">
            <span className="group-open:hidden">Ver {resto.length} más</span>
            <span className="hidden group-open:inline">Ocultar</span>
          </summary>
          <ol className="mt-4">
            {resto.map((e, k) => (
              <Paso key={k} e={e} ultimo={k === resto.length - 1} />
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
