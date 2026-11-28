"use client";

import { useState } from "react";
import type { ProyectoJson } from "@/lib/tipos";

type Persona = { nombre: string; github: string; rol: string };

const campo = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900";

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
      const r = await fetch("/api/planear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, agencia, cliente, meta, fecha_inicio: inicio, fecha_entrega: entrega, personas: personas.filter((p) => p.nombre.trim()) }),
      });
      const j = await r.json();
      if (!j.ok) setError(j.error);
      else setPlan(j.proyecto);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEstado("");
    }
  }

  async function crear() {
    if (!plan) return;
    setEstado("creando");
    setError(null);
    try {
      const r = await fetch("/api/crear-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo, proyecto: plan, colaboradores: personas.map((p) => p.github.trim()).filter(Boolean) }),
      });
      const j = await r.json();
      if (j.ok) setResultado(j);
      else if (j.manual) setResultado({ pasos: j.pasos });
      else setError(j.error);
    } catch (e) {
      setError((e as Error).message);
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

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <header>
        <a href="/" className="text-sm text-emerald-700 hover:underline">← Volver a la ventana</a>
        <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-emerald-700">Basilick · Nuevo proyecto</p>
        <h1 className="text-2xl font-bold md:text-3xl">Crea un repositorio inteligente</h1>
        <p className="text-slate-600">Describe el proyecto y tu equipo. La SI propone fases y tareas; al aprobar, Basilick crea el repo donde trabajarán las SI de cada persona.</p>
      </header>

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 md:p-6">
        <label className="space-y-1 md:col-span-2"><span className="text-sm font-semibold">Proyecto</span><input className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>
        <label className="space-y-1"><span className="text-sm font-semibold">Empresa de desarrollo</span><input className={campo} value={agencia} onChange={(e) => setAgencia(e.target.value)} /></label>
        <label className="space-y-1"><span className="text-sm font-semibold">Cliente</span><input className={campo} value={cliente} onChange={(e) => setCliente(e.target.value)} /></label>
        <label className="space-y-1 md:col-span-2"><span className="text-sm font-semibold">Meta</span><textarea className={campo} rows={2} value={meta} onChange={(e) => setMeta(e.target.value)} /></label>
        <label className="space-y-1"><span className="text-sm font-semibold">Inicio</span><input type="date" className={campo} value={inicio} onChange={(e) => setInicio(e.target.value)} /></label>
        <label className="space-y-1"><span className="text-sm font-semibold">Entrega</span><input type="date" className={campo} value={entrega} onChange={(e) => setEntrega(e.target.value)} /></label>

        <div className="space-y-2 md:col-span-2">
          <span className="text-sm font-semibold">Equipo</span>
          {personas.map((p, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-[2fr_2fr_2fr_auto]">
              <input className={campo} placeholder="Nombre" value={p.nombre} onChange={(e) => cambiar(i, "nombre", e.target.value)} />
              <input className={campo} placeholder="Usuario de GitHub (para invitarlo)" value={p.github} onChange={(e) => cambiar(i, "github", e.target.value)} />
              <input className={campo} placeholder="Rol" value={p.rol} onChange={(e) => cambiar(i, "rol", e.target.value)} />
              <button className="rounded-lg border border-slate-300 px-3 text-sm hover:bg-slate-100" onClick={() => setPersonas((ps) => ps.filter((_, j) => j !== i))}>Quitar</button>
            </div>
          ))}
          <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100" onClick={() => setPersonas((ps) => [...ps, { nombre: "", github: "", rol: "" }])}>+ Persona</button>
        </div>

        <div className="md:col-span-2">
          <button onClick={planear} disabled={estado !== ""} className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
            {estado === "planeando" ? "La SI está planeando…" : "Planear con SI"}
          </button>
        </div>
      </section>

      {error && <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</div>}

      {plan && (
        <section className="space-y-4 rounded-xl border-2 border-emerald-600 bg-white p-4 shadow md:p-6">
          <h2 className="text-xl font-bold">Plan propuesto por la SI</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {plan.fases.map((f) => (
              <div key={f.id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-semibold">{f.id} · {f.nombre} <span className="font-normal text-slate-500">· límite {f.fecha_limite}</span></p>
                <p className="text-sm text-slate-600">Compuerta: {f.compuerta}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {plan.tareas.filter((t) => t.fase === f.id).map((t) => (
                    <li key={t.id}>
                      <b>{t.titulo}</b> · {nombreDe(t.dueno)} · {t.fecha_limite}
                      {t.bloqueada_por.length > 0 && <span className="text-amber-700"> · depende de {t.bloqueada_por.join(", ")}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-end">
            <label className="flex-1 space-y-1"><span className="text-sm font-semibold">Nombre del repo</span><input className={campo} value={repo} onChange={(e) => setRepo(e.target.value)} /></label>
            <button onClick={crear} disabled={estado !== ""} className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
              {estado === "creando" ? "Creando repo…" : "Aprobar y crear repo inteligente"}
            </button>
            <button onClick={descargar} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100">Descargar proyecto.json</button>
          </div>
        </section>
      )}

      {resultado && (
        <section className="space-y-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
          {resultado.url ? (
            <>
              <p className="font-semibold">Repo creado: <a className="text-emerald-800 underline" href={resultado.url} target="_blank" rel="noreferrer">{resultado.url}</a></p>
              {resultado.invitados && resultado.invitados.length > 0 && <p className="text-sm">Invitados: {resultado.invitados.join(", ")}</p>}
              <p className="text-sm">{resultado.siguiente}</p>
            </>
          ) : (
            <>
              <p className="font-semibold">Para crear el repo a mano:</p>
              <ol className="list-decimal space-y-1 pl-5 text-sm">{resultado.pasos?.map((p, i) => <li key={i}>{p}</li>)}</ol>
            </>
          )}
        </section>
      )}
    </main>
  );
}
