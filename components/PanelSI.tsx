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

function Kpi({ etiqueta, valor, icono: Icono }: { etiqueta: string; valor: number; icono: LucideIcon }) {
  const color = valor === 0 ? "text-bk-ok" : "text-bk-warn";
  return (
    <div className="rounded-xl border border-bk-border bg-bk-surface p-5">
      <p className="flex items-center gap-2 text-xs font-medium text-bk-muted">
        <Icono className="h-4 w-4" aria-hidden />
        {etiqueta}
      </p>
      <p className={cn("mt-2 text-4xl font-semibold tabular-nums", color)}>
        <NumberTicker value={valor} />
      </p>
    </div>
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

  return (
    <div className="flex flex-col gap-8">
      <section className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent p-6 md:p-8">
        {cargando && <BorderBeam size={160} duration={5} colorFrom="#10B981" colorTo="#38BDF8" borderWidth={2} />}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-sm font-medium text-bk-brand">
              <Sparkles className="h-4 w-4" aria-hidden />
              Lo que dice la Super Intelligence
            </p>
            <p className="text-sm text-bk-muted">
              La SI lee el repo del proyecto (plan, reportes, commits, ramas y PRs) y lo interpreta.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={pedirAnalisis}
              disabled={ocupado}
              title="Corre el motor de SI desde aquí. Gasta saldo de la API; normalmente no hace falta: el repo se analiza solo en cada push."
              className="rounded-lg border border-bk-border px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-bk-surface-2 disabled:opacity-50"
            >
              {cargando ? "Analizando…" : "Analizar ahora (usa saldo)"}
            </button>
            <button
              onClick={actualizar}
              disabled={ocupado}
              className="inline-flex items-center gap-2 rounded-lg bg-bk-brand px-4 py-2 text-sm font-semibold text-bk-bg hover:bg-emerald-400 disabled:opacity-50"
            >
              <RefreshCw className={cn("h-4 w-4", refrescando && "animate-spin")} aria-hidden />
              {refrescando ? "Actualizando…" : "Actualizar"}
            </button>
          </div>
        </div>

        {cargando && (
          <div role="status" className="mt-6 space-y-4">
            <AnimatedShinyText className="text-base font-medium" shimmerWidth={160}>
              La SI está revisando commits y diffs…
            </AnimatedShinyText>
            <div className="grid gap-3 md:grid-cols-3" aria-hidden>
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-bk-surface-2" />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</div>
        )}

        {analisis ? (
          <div className="mt-6 space-y-3">
            {est && EstIcono && (
              <Badge className={cn("gap-2 rounded-full px-4 py-1.5 text-base font-semibold shadow-none hover:opacity-100", est.clase)}>
                <EstIcono className="h-5 w-5" aria-hidden />
                {est.texto}
              </Badge>
            )}
            <p className="text-xl leading-relaxed text-zinc-100">{analisis.resumen}</p>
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
            <div className="mt-6 rounded-xl border border-dashed border-bk-border p-4 text-bk-muted">
              El repo todavía no tiene análisis. Se genera solo con el siguiente push a <code className="font-mono text-zinc-300">main</code> (GitHub Action del repo inteligente).
            </div>
          )
        )}
      </section>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi etiqueta="Fases en riesgo" valor={kpis.fasesEnRiesgo} icono={AlertTriangle} />
        <Kpi etiqueta="Tareas vencidas" valor={kpis.tareasVencidas} icono={AlertOctagon} />
        <Kpi etiqueta="Personas bloqueadas" valor={kpis.personasBloqueadas} icono={UserX} />
        <Kpi etiqueta="Incongruencias" valor={kpis.incongruencias} icono={GitCompareArrows} />
      </div>

      <FasesRadial senales={senales} analisis={analisis} />

      {analisis && (
        <div className="space-y-4">
          <TarjetasSI a={analisis} nombres={nombres} senales={senales} />
          <EvidenciaRevisada items={analisis.evidencia_revisada} rondas={analisis.rondas} />
        </div>
      )}

      {/* Con análisis de la SI, el respaldo queda cerrado; sin análisis se muestra abierto. */}
      <details open={!analisis} className="group rounded-xl border border-bk-border bg-bk-surface/50 p-4">
        <summary className="cursor-pointer select-none text-sm font-medium text-bk-muted hover:text-zinc-200">
          Señales sin SI (respaldo)
          <span className="ml-2 text-xs font-normal">calculadas directo del repo, sin la SI</span>
        </summary>
        <div className="mt-4">
          <SenalesResumen s={senales} nombres={nombres} />
        </div>
      </details>
    </div>
  );
}
