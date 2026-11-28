"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AnalisisGuardado, AnalisisSI } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";
import TarjetasSI from "./TarjetasSI";
import SenalesResumen from "./SenalesResumen";
import EvidenciaRevisada from "./EvidenciaRevisada";
import FasesRadial from "./FasesRadial";
import { AlertOctagon, AlertTriangle, CheckCircle2, RefreshCw, Sparkles, UserX, GitCompareArrows, type LucideIcon } from "lucide-react";
import { BorderBeam } from "./ui/border-beam";
import { AnimatedShinyText } from "./ui/animated-shiny-text";
import { NumberTicker } from "./ui/number-ticker";
import { Badge } from "./ui/badge";
import { motion, useReducedMotion } from "motion/react";
import OrbeCliente from "./OrbeCliente";
import Aparece from "./Aparece";
import { cn } from "@/lib/utils";

const ESTADO: Record<AnalisisSI["estado_general"], { texto: string; clase: string; icono: LucideIcon }> = {
  en_tiempo: { texto: "En tiempo", clase: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300", icono: CheckCircle2 },
  en_riesgo: { texto: "En riesgo", clase: "border-amber-500/40 bg-amber-500/15 text-amber-300", icono: AlertTriangle },
  atrasado: { texto: "Atrasado", clase: "border-rose-500/40 bg-rose-500/15 text-rose-300", icono: AlertOctagon },
};

// "hace 5 min": se calcula en el cliente después de montar (evita diferencias entre servidor y cliente).
function haceCuanto(iso: string, ahora: number): string {
  const min = Math.max(0, Math.round((ahora - new Date(iso).getTime()) / 60_000));
  if (Number.isNaN(min)) return "";
  if (min < 1) return "hace menos de un minuto";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} d`;
}

const COLOR_ORBE: Record<AnalisisSI["estado_general"], string> = {
  en_tiempo: "#10B981",
  en_riesgo: "#F59E0B",
  atrasado: "#F43F5E",
};

function Kpi({ etiqueta, valor, icono: Icono, i }: { etiqueta: string; valor: number; icono: LucideIcon; i: number }) {
  const reducir = useReducedMotion();
  const ok = valor === 0;
  return (
    <motion.div
      initial={reducir ? false : { opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={reducir ? undefined : { y: -4, scale: 1.02 }}
      transition={{ duration: 0.55, delay: 0.25 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="glass group relative flex flex-col justify-between overflow-hidden rounded-2xl p-5"
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full blur-2xl transition-opacity group-hover:opacity-100",
          ok ? "bg-emerald-400/25 opacity-60" : "bg-amber-400/30 opacity-70",
        )}
      />
      <p className="relative flex items-center gap-2 text-xs font-medium text-bk-muted">
        <Icono className={cn("h-4 w-4", ok ? "text-bk-ok" : "text-bk-warn")} aria-hidden />
        {etiqueta}
      </p>
      <p className={cn("relative mt-4 font-mono text-5xl font-semibold tabular-nums tracking-tight", ok ? "text-bk-ok" : "text-bk-warn")}>
        <NumberTicker value={valor} />
      </p>
    </motion.div>
  );
}

export default function PanelSI({
  senales,
  nombres,
  inicial,
}: {
  senales: Senales;
  nombres: Record<string, string>;
  inicial: AnalisisGuardado | null;
}) {
  const router = useRouter();
  // El análisis viene del repo (estado/analisis.json, escrito por el motor en cada push a main). Leerlo no gasta saldo.
  const [analisis, setAnalisis] = useState<AnalisisSI | null>(inicial);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [generado, setGenerado] = useState<string | null>(inicial?.generado ?? null);

  // Al pulsar "Actualizar" la página vuelve a leer el repo; si el motor dejó un análisis nuevo, se muestra.
  useEffect(() => {
    if (inicial) {
      setAnalisis(inicial);
      setGenerado(inicial.generado ?? null);
    }
  }, [inicial?.generado]); // eslint-disable-line react-hooks/exhaustive-deps
  const [refrescando, startTransition] = useTransition();

  async function pedirAnalisis() {
    setCargando(true);
    setError(null);
    try {
      const r = await fetch("/api/analisis", { method: "POST", cache: "no-store" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        setError(j?.error ?? `La SI no respondió (HTTP ${r.status}).`);
      } else {
        setAnalisis(j.analisis as AnalisisSI);
        setGenerado(j.generado);
      }
    } catch (e) {
      setError(`No se pudo contactar a la SI: ${(e as Error).message}`);
    } finally {
      setCargando(false);
    }
  }

  function actualizar() {
    // Solo vuelve a leer el repo (sin caché). No llama a la SI: el análisis lo escribe el motor del repo.
    startTransition(() => router.refresh());
  }

  const ocupado = cargando || refrescando;

  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  // KPI derivados de las señales (sin tocar lib/senales.ts)
  const kpis = {
    fasesEnRiesgo: senales.fases.filter((f) => f.en_riesgo).length,
    tareasVencidas: senales.tareas.filter((t) => t.vencida).length,
    personasBloqueadas: new Set(senales.bloqueos.flatMap((b) => b.a)).size,
    incongruencias: senales.tareas.filter((t) => t.incongruencia).length,
  };
  const est = analisis ? ESTADO[analisis.estado_general] : null;
  const EstIcono = est?.icono;

  const colorOrbe = analisis ? COLOR_ORBE[analisis.estado_general] ?? "#10B981" : "#10B981";

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="grid gap-4 md:grid-cols-12 md:gap-6">
        <Aparece className="md:col-span-8" y={28}>
          <section className="glass glass-hero relative h-full min-h-[360px] overflow-hidden rounded-3xl p-6 md:p-10">
            {cargando && <BorderBeam size={220} duration={4} colorFrom="#10B981" colorTo="#38BDF8" borderWidth={2} />}

            {/* orbe 3D de la SI (solo cliente), detrás del texto a la derecha */}
            <div aria-hidden className="pointer-events-none absolute -right-24 top-1/2 h-[300px] w-[300px] -translate-y-1/2 opacity-60 md:-right-8 md:h-[380px] md:w-[380px] md:opacity-95">
              <div className="absolute inset-0 rounded-full bg-emerald-400/10 blur-3xl" />
              <OrbeCliente color={colorOrbe} />
            </div>

            <div className="relative z-10 flex h-full flex-col gap-5 md:max-w-[56%]">
              <div className="space-y-2">
                <p className="flex items-center gap-2 font-display text-sm font-medium tracking-wide text-bk-brand">
                  <Sparkles className="h-4 w-4" aria-hidden />
                  Lo que dice la Super Intelligence
                </p>
                <p className="text-sm text-bk-muted">
                  La SI lee el repo del proyecto (plan, reportes, commits, ramas y PRs) y lo interpreta.
                </p>
              </div>

              {cargando && (
                <div role="status" className="space-y-4">
                  <AnimatedShinyText className="font-display text-xl font-medium" shimmerWidth={180}>
                    La SI está revisando commits y diffs…
                  </AnimatedShinyText>
                  <div className="grid gap-3 sm:grid-cols-3" aria-hidden>
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</div>
              )}

              {analisis ? (
                <div className="space-y-4">
                  {est && EstIcono && (
                    <Badge className={cn("gap-2 rounded-full px-4 py-1.5 font-display text-base font-semibold shadow-none backdrop-blur hover:opacity-100", est.clase)}>
                      <EstIcono className="h-5 w-5" aria-hidden />
                      {est.texto}
                    </Badge>
                  )}
                  <p className="font-display text-2xl leading-snug tracking-tight text-zinc-50 md:text-[1.7rem]">{analisis.resumen}</p>
                  {generado && (
                    <p className="text-xs text-bk-muted">
                      Análisis del repo generado {ahora !== null ? haceCuanto(generado, ahora) : ""}
                      <span className="ml-1 font-mono">
                        · {new Date(generado).toLocaleString("es-MX", { timeZone: "America/Chihuahua" })}
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                !cargando && (
                  <p className="my-auto font-display text-2xl leading-snug tracking-tight text-zinc-100 md:text-3xl">
                    El repo todavía no tiene análisis; se genera solo con el siguiente push a{" "}
                    <code className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[0.8em] text-emerald-300">main</code>
                  </p>
                )
              )}

              <div className="mt-auto flex flex-wrap gap-3 pt-2">
                <button
                  onClick={actualizar}
                  disabled={ocupado}
                  className="inline-flex items-center gap-2 rounded-xl bg-bk-brand px-5 py-2.5 text-sm font-semibold text-bk-bg shadow-[0_0_30px_-4px_rgba(16,185,129,0.7)] transition hover:-translate-y-0.5 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <RefreshCw className={cn("h-4 w-4", refrescando && "animate-spin")} aria-hidden />
                  {refrescando ? "Actualizando…" : "Actualizar"}
                </button>
                <button
                  onClick={pedirAnalisis}
                  disabled={ocupado}
                  title="Corre el motor de SI desde aquí. Gasta saldo de la API; normalmente no hace falta: el repo se analiza solo en cada push."
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-300 backdrop-blur transition hover:bg-white/10 disabled:opacity-50"
                >
                  {cargando ? "Analizando…" : "Analizar ahora (usa saldo)"}
                </button>
              </div>
            </div>
          </section>
        </Aparece>

        <div className="grid grid-cols-2 gap-4 md:col-span-4 md:gap-6">
          <Kpi i={0} etiqueta="Fases en riesgo" valor={kpis.fasesEnRiesgo} icono={AlertTriangle} />
          <Kpi i={1} etiqueta="Tareas vencidas" valor={kpis.tareasVencidas} icono={AlertOctagon} />
          <Kpi i={2} etiqueta="Personas bloqueadas" valor={kpis.personasBloqueadas} icono={UserX} />
          <Kpi i={3} etiqueta="Incongruencias" valor={kpis.incongruencias} icono={GitCompareArrows} />
        </div>
      </div>

      <FasesRadial senales={senales} analisis={analisis} />

      {analisis && (
        <div className="space-y-4">
          <TarjetasSI a={analisis} nombres={nombres} senales={senales} />
          <EvidenciaRevisada items={analisis.evidencia_revisada} rondas={analisis.rondas} />
        </div>
      )}

      <details open={!analisis} className="group glass rounded-2xl p-5">
        <summary className="cursor-pointer select-none font-display text-sm font-medium tracking-wide text-bk-muted hover:text-zinc-200">
          Señales sin SI (respaldo)
          <span className="ml-2 font-sans text-xs font-normal">calculadas directo del repo, sin la SI</span>
        </summary>
        <div className="mt-4">
          <SenalesResumen s={senales} nombres={nombres} />
        </div>
      </details>
    </div>
  );
}
