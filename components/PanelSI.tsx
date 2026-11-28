"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AnalisisGuardado, AnalisisSI } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";
import TarjetasSI from "./TarjetasSI";
import SenalesResumen from "./SenalesResumen";
import EvidenciaRevisada from "./EvidenciaRevisada";

const ESTADO = {
  en_tiempo: { texto: "En tiempo", clase: "bg-emerald-500/15 text-emerald-300" },
  en_riesgo: { texto: "En riesgo", clase: "bg-amber-500/15 text-amber-300" },
  atrasado: { texto: "Atrasado", clase: "bg-rose-500/15 text-rose-300" },
} as const;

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

  return (
    <section className="space-y-4 rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent p-5 md:p-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">Lo que dice la Super Intelligence</h2>
          <p className="text-sm text-bk-muted">
            La SI lee el repo del proyecto (plan, reportes, commits, ramas y PRs) y lo interpreta.
          </p>
        </div>
        <div className="flex gap-2">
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
            className="rounded-lg bg-bk-brand px-4 py-2 text-sm font-semibold text-bk-bg hover:bg-emerald-400 disabled:opacity-50"
          >
            {refrescando ? "Actualizando…" : "Actualizar"}
          </button>
        </div>
      </div>

      {cargando && (
        <div role="status" className="animate-pulse rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-200">
          La SI está revisando commits y diffs…
        </div>
      )}

      {error && <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</div>}

      {analisis ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-bk-surface p-5">
            <span className={`mr-2 rounded-full px-3 py-1 text-sm font-bold ${ESTADO[analisis.estado_general]?.clase ?? ""}`}>
              {ESTADO[analisis.estado_general]?.texto ?? analisis.estado_general}
            </span>
            <p className="mt-3 text-lg">{analisis.resumen}</p>
            {generado && (
              <p className="mt-1 text-xs text-bk-muted">
                Análisis del repo generado {new Date(generado).toLocaleString("es-MX", { timeZone: "America/Chihuahua" })}
              </p>
            )}
          </div>
          <TarjetasSI a={analisis} nombres={nombres} />
          <EvidenciaRevisada items={analisis.evidencia_revisada} rondas={analisis.rondas} />
        </div>
      ) : (
        !cargando && (
          <div className="rounded-lg border border-dashed border-bk-border p-4 text-bk-muted">
            El repo todavía no tiene análisis. Se genera solo con el siguiente push a <code>main</code> (GitHub Action del repo inteligente).
          </div>
        )
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold text-bk-muted">Señales calculadas sin SI (siempre visibles)</h3>
        <SenalesResumen s={senales} nombres={nombres} />
      </div>
    </section>
  );
}
