"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AnalisisSI } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";
import TarjetasSI from "./TarjetasSI";
import SenalesResumen from "./SenalesResumen";
import EvidenciaRevisada from "./EvidenciaRevisada";

const ESTADO = {
  en_tiempo: { texto: "En tiempo", clase: "bg-emerald-100 text-emerald-800" },
  en_riesgo: { texto: "En riesgo", clase: "bg-amber-100 text-amber-800" },
  atrasado: { texto: "Atrasado", clase: "bg-red-100 text-red-800" },
} as const;

export default function PanelSI({ senales, nombres }: { senales: Senales; nombres: Record<string, string> }) {
  const router = useRouter();
  const [analisis, setAnalisis] = useState<AnalisisSI | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [generado, setGenerado] = useState<string | null>(null);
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
    // Vuelve a leer GitHub (página dinámica, sin caché) y, si ya había análisis, lo repite.
    startTransition(() => router.refresh());
    if (analisis || error) void pedirAnalisis();
  }

  const ocupado = cargando || refrescando;

  return (
    <section className="space-y-4 rounded-xl border-2 border-emerald-600 bg-white p-4 shadow md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold md:text-2xl">Lo que dice la Super Intelligence</h2>
          <p className="text-sm text-slate-500">
            La SI lee el repo del proyecto (plan, reportes, commits, ramas y PRs) y lo interpreta.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={pedirAnalisis}
            disabled={ocupado}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {cargando ? "Analizando…" : "Analizar ahora"}
          </button>
          <button
            onClick={actualizar}
            disabled={ocupado}
            className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100 disabled:opacity-50"
          >
            {refrescando ? "Actualizando…" : "Actualizar"}
          </button>
        </div>
      </div>

      {cargando && (
        <div role="status" className="animate-pulse rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">
          La SI está revisando commits y diffs…
        </div>
      )}

      {error && <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</div>}

      {analisis ? (
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-4">
            <span className={`mr-2 rounded-full px-3 py-1 text-sm font-bold ${ESTADO[analisis.estado_general]?.clase ?? ""}`}>
              {ESTADO[analisis.estado_general]?.texto ?? analisis.estado_general}
            </span>
            <p className="mt-3 text-lg">{analisis.resumen}</p>
            {generado && (
              <p className="mt-1 text-xs text-slate-400">
                Análisis generado {new Date(generado).toLocaleString("es-MX", { timeZone: "America/Chihuahua" })}
              </p>
            )}
          </div>
          <TarjetasSI a={analisis} nombres={nombres} />
          <EvidenciaRevisada items={analisis.evidencia_revisada} rondas={analisis.rondas} />
        </div>
      ) : (
        !cargando && (
          <div className="rounded-lg border border-dashed border-slate-300 p-4 text-slate-600">
            Sin análisis aún. Pulsa <b>Analizar ahora</b> para que la SI interprete el estado del proyecto.
          </div>
        )
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-500">Señales calculadas sin SI (siempre visibles)</h3>
        <SenalesResumen s={senales} nombres={nombres} />
      </div>
    </section>
  );
}
