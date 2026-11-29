"use client";

import { useState } from "react";
import type { ProyectoJson } from "@/lib/tipos";

type Persona = { nombre: string; github: string; rol: string };

const TIMEOUT_PLANEAR_MS = 90_000;
const TIMEOUT_CREAR_MS = 45_000;

const campo =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-bk-text placeholder:text-zinc-500 outline-none ring-bk-brand/40 focus:border-emerald-500/40 focus:ring-2";
const botonSecundario =
  "rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-bk-text hover:bg-white/10 disabled:opacity-50";
const botonPrimario =
  "inline-flex items-center justify-center rounded-xl bg-bk-brand px-5 py-2.5 text-sm font-semibold text-bk-bg shadow-[0_0_30px_-4px_rgba(16,185,129,0.7)] transition hover:-translate-y-0.5 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:translate-y-0";

function mensajeDeError(e: unknown, respaldo: string): string {
  if (e instanceof DOMException && (e.name === "AbortError" || e.name === "TimeoutError")) {
    return "La SI tardó demasiado en responder. Inténtalo de nuevo.";
  }
  return e instanceof Error && e.message ? e.message : respaldo;
}

async function postJson(url: string, cuerpo: unknown, ms: number) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(ms),
    cache: "no-store",
  });
  const j = await r.json().catch(() => null);
  if (!j) throw new Error(`No se pudo leer la respuesta (HTTP ${r.status}).`);
  return { r, j };
}

export default function NuevoProyecto() {
  const [nombre, setNombre] = useState("Sprint: app de seguimiento de envíos");
  const [agencia, setAgencia] = useState("Mezquite Software");
  const [cliente, setCliente] = useState("Ruta Norte Logística");
  const [meta, setMeta] = useState("Que los clientes rastreen sus envíos en tiempo real desde una app móvil y reciban notificaciones de entrega.");
  const [inicio, setInicio] = useState("2026-12-07");
  const [entrega, setEntrega] = useState("2027-01-15");
  const [personas, setPersonas] = useState<Persona[]>([
    { nombre: "Ana Torres", github: "", rol: "Frontend" },
    { nombre: "Luis Ramírez", github: "", rol: "Backend" },
    { nombre: "Carla Méndez", github: "", rol: "UI y design system" },
  ]);
  const [plan, setPlan] = useState<ProyectoJson | null>(null);
  const [repo, setRepo] = useState("ruta-norte-rastreo");
  const [estado, setEstado] = useState<"" | "planeando" | "creando">("");
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ url?: string; pasos?: string[]; siguiente?: string; invitados?: string[] } | null>(null);

  const cambiar = (i: number, k: keyof Persona, v: string) => setPersonas((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p)));

  async function planear() {
    setEstado("planeando");
    setError(null);
    setPlan(null);
    setResultado(null);
    try {
      const { r, j } = await postJson(
        "/api/planear",
        { nombre, agencia, cliente, meta, fecha_inicio: inicio, fecha_entrega: entrega, personas: personas.filter((p) => p.nombre.trim()) },
        TIMEOUT_PLANEAR_MS,
      );
      if (!j.ok) setError(j.error || `La SI no pudo planear (HTTP ${r.status}).`);
      else setPlan(j.proyecto);
    } catch (e) {
      setError(mensajeDeError(e, "No se pudo contactar a la SI."));
    } finally {
      setEstado("");
    }
  }

  async function crear() {
    if (!plan) return;
    setEstado("creando");
    setError(null);
    try {
      const { r, j } = await postJson(
        "/api/crear-repo",
        { repo, proyecto: plan, colaboradores: personas.map((p) => p.github.trim()).filter(Boolean) },
        TIMEOUT_CREAR_MS,
      );
      if (j.ok) setResultado(j);
      else if (j.manual) setResultado({ pasos: j.pasos, siguiente: j.error });
      else setError(j.error || `No se pudo crear el repo (HTTP ${r.status}).`);
    } catch (e) {
      setError(mensajeDeError(e, "No se pudo crear el repo."));
    } finally {
      setEstado("");
    }
  }

  function descargar() {
    if (!plan) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(plan, null, 2) + "\n"], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "proyecto.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  const nombreDe = (id: string) => plan?.personas.find((p) => p.id === id)?.nombre ?? id;
  const ocupado = estado !== "";

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <header className="space-y-2">
        <a href="/" className="text-sm text-bk-brand hover:underline">
          ← Volver a la ventana
        </a>
        <p className="font-display text-sm font-medium tracking-wide text-bk-brand">Basilick · Nuevo proyecto</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-bk-text md:text-4xl">Crea un repositorio inteligente</h1>
        <p className="text-sm text-bk-muted">
          Describe el proyecto y tu equipo. La SI propone fases y tareas; al aprobar, Basilick crea el repo donde trabajarán las SI de cada persona.
        </p>
      </header>

      <section className="glass grid gap-4 rounded-2xl p-4 md:grid-cols-2 md:p-6">
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm font-semibold text-bk-text">Proyecto</span>
          <input className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-semibold text-bk-text">Empresa de desarrollo</span>
          <input className={campo} value={agencia} onChange={(e) => setAgencia(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-semibold text-bk-text">Cliente</span>
          <input className={campo} value={cliente} onChange={(e) => setCliente(e.target.value)} />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm font-semibold text-bk-text">Meta</span>
          <textarea className={campo} rows={2} value={meta} onChange={(e) => setMeta(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-semibold text-bk-text">Inicio</span>
          <input type="date" className={`${campo} scheme-dark`} value={inicio} onChange={(e) => setInicio(e.target.value)} />
        </label>
        <label className="space-y-1">
          <span className="text-sm font-semibold text-bk-text">Entrega</span>
          <input type="date" className={`${campo} scheme-dark`} value={entrega} onChange={(e) => setEntrega(e.target.value)} />
        </label>

        <div className="space-y-2 md:col-span-2">
          <span className="text-sm font-semibold text-bk-text">Equipo</span>
          {personas.map((p, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-[2fr_2fr_2fr_auto]">
              <input className={campo} placeholder="Nombre" value={p.nombre} onChange={(e) => cambiar(i, "nombre", e.target.value)} />
              <input className={campo} placeholder="Usuario de GitHub (para invitarlo)" value={p.github} onChange={(e) => cambiar(i, "github", e.target.value)} />
              <input className={campo} placeholder="Rol" value={p.rol} onChange={(e) => cambiar(i, "rol", e.target.value)} />
              <button type="button" className={botonSecundario} disabled={ocupado} onClick={() => setPersonas((ps) => ps.filter((_, j) => j !== i))}>
                Quitar
              </button>
            </div>
          ))}
          <button type="button" className={botonSecundario} disabled={ocupado} onClick={() => setPersonas((ps) => [...ps, { nombre: "", github: "", rol: "" }])}>
            + Persona
          </button>
        </div>

        <div className="md:col-span-2">
          <button type="button" onClick={planear} disabled={ocupado} className={botonPrimario}>
            {estado === "planeando" ? "La SI está planeando…" : "Planear con SI"}
          </button>
        </div>
      </section>

      {estado === "planeando" && (
        <div role="status" className="animate-pulse rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-200">
          La SI está proponiendo fases y tareas…
        </div>
      )}
      {estado === "creando" && (
        <div role="status" className="animate-pulse rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-200">
          Creando el repositorio inteligente…
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200" role="alert">
          {error}
        </div>
      )}

      {plan && (
        <section className="glass glass-hero space-y-4 rounded-2xl p-4 md:p-6">
          <h2 className="font-display text-xl font-semibold text-bk-text">Plan propuesto por la SI</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {plan.fases.map((f) => (
              <div key={f.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="font-semibold text-bk-text">
                  {f.id} · {f.nombre} <span className="font-normal text-bk-muted">· límite {f.fecha_limite}</span>
                </p>
                <p className="text-sm text-zinc-300">Compuerta: {f.compuerta}</p>
                <ul className="mt-2 space-y-1 text-sm text-bk-text">
                  {plan.tareas.filter((t) => t.fase === f.id).map((t) => (
                    <li key={t.id}>
                      <b>{t.titulo}</b> · {nombreDe(t.dueno)} · {t.fecha_limite}
                      {t.bloqueada_por.length > 0 && <span className="text-amber-300"> · depende de {t.bloqueada_por.join(", ")}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-end">
            <label className="flex-1 space-y-1">
              <span className="text-sm font-semibold text-bk-text">Nombre del repo</span>
              <input className={campo} value={repo} onChange={(e) => setRepo(e.target.value)} />
            </label>
            <button type="button" onClick={crear} disabled={ocupado} className={botonPrimario}>
              {estado === "creando" ? "Creando repo…" : "Aprobar y crear repo inteligente"}
            </button>
            <button type="button" onClick={descargar} disabled={ocupado} className={botonSecundario}>
              Descargar proyecto.json
            </button>
          </div>
        </section>
      )}

      {resultado && (
        <section className="space-y-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-bk-text">
          {resultado.url ? (
            <>
              <p className="font-semibold">
                Repo creado:{" "}
                <a className="text-bk-brand underline" href={resultado.url} target="_blank" rel="noreferrer">
                  {resultado.url}
                </a>
              </p>
              {resultado.invitados && resultado.invitados.length > 0 && <p className="text-sm text-zinc-300">Invitados: {resultado.invitados.join(", ")}</p>}
              {resultado.siguiente && <p className="text-sm text-zinc-300">{resultado.siguiente}</p>}
            </>
          ) : (
            <>
              <p className="font-semibold text-bk-text">Para crear el repo a mano:</p>
              {resultado.siguiente && <p className="text-sm text-zinc-300">{resultado.siguiente}</p>}
              <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-200">{resultado.pasos?.map((p, i) => <li key={i}>{p}</li>)}</ol>
            </>
          )}
        </section>
      )}
    </main>
  );
}
