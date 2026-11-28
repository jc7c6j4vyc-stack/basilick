"use client";

import { motion, useReducedMotion } from "motion/react";
import { AlertTriangle, CheckCircle2, GitBranch, Info, LifeBuoy, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tono = "rojo" | "ambar" | "verde" | "azul" | "slate";

const TONOS: Record<Tono, { icono: LucideIcon; clase: string; brillo: string }> = {
  rojo: { icono: AlertTriangle, clase: "text-bk-risk", brillo: "from-rose-500/25" },
  ambar: { icono: GitBranch, clase: "text-bk-warn", brillo: "from-amber-500/25" },
  verde: { icono: CheckCircle2, clase: "text-bk-ok", brillo: "from-emerald-500/25" },
  azul: { icono: LifeBuoy, clase: "text-bk-info", brillo: "from-sky-500/25" },
  slate: { icono: Info, clase: "text-bk-muted", brillo: "from-zinc-400/20" },
};

export default function Tarjeta({
  titulo,
  tono = "slate",
  icono,
  className,
  children,
}: {
  titulo: string;
  tono?: Tono;
  icono?: LucideIcon;
  className?: string;
  children: React.ReactNode;
}) {
  const t = TONOS[tono];
  const Icono = icono ?? t.icono;
  const reducir = useReducedMotion();
  return (
    <motion.section
      initial={reducir ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      whileHover={reducir ? undefined : { y: -4 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn("glass group relative overflow-hidden rounded-2xl p-5", className)}
    >
      {/* brillo de esquina según el tono */}
      <div aria-hidden className={cn("pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br to-transparent opacity-60 blur-2xl transition-opacity group-hover:opacity-100", t.brillo)} />
      <h3 className="relative mb-3 flex items-center gap-2 font-display text-sm font-medium tracking-wide text-bk-text">
        <span className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-white/5">
          <Icono className={cn("h-4 w-4 shrink-0", t.clase)} aria-hidden />
        </span>
        {titulo}
      </h3>
      <div className="relative space-y-3 text-sm text-zinc-300">{children}</div>
    </motion.section>
  );
}
