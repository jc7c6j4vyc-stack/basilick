import { AlertTriangle, CheckCircle2, GitBranch, Info, LifeBuoy, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tono = "rojo" | "ambar" | "verde" | "azul" | "slate";

const TONOS: Record<Tono, { icono: LucideIcon; clase: string }> = {
  rojo: { icono: AlertTriangle, clase: "text-bk-risk" },
  ambar: { icono: GitBranch, clase: "text-bk-warn" },
  verde: { icono: CheckCircle2, clase: "text-bk-ok" },
  azul: { icono: LifeBuoy, clase: "text-bk-info" },
  slate: { icono: Info, clase: "text-bk-muted" },
};

export default function Tarjeta({
  titulo,
  tono = "slate",
  icono,
  children,
}: {
  titulo: string;
  tono?: Tono;
  icono?: LucideIcon;
  children: React.ReactNode;
}) {
  const t = TONOS[tono];
  const Icono = icono ?? t.icono;
  return (
    <section className="rounded-xl border border-bk-border bg-bk-surface p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-bk-text">
        <Icono className={cn("h-4 w-4 shrink-0", t.clase)} aria-hidden />
        {titulo}
      </h3>
      <div className="space-y-3 text-sm text-zinc-300">{children}</div>
    </section>
  );
}
