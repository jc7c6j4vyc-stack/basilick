import type { DatosProyecto, Tarea } from "../lib/tipos";
import { predecirFase } from "./prediccion";

// Señales objetivas, calculadas sin SI. Si la SI falla, la UI muestra esto.

export interface SenalTarea {
  tarea: string;
  titulo: string;
  dueno: string;
  fase: string;
  estado: Tarea["estado"];
  avance: number;
  fecha_limite: string;
  rama: string;
  rama_existe: boolean;
  commits_total: number;
  ultimo_commit: string | null; // AAAA-MM-DD
  dias_sin_commit: number | null;
  pr: { numero: number; estado: string } | null;
  vencida: boolean;
  dias_vencida: number;
  bloqueada_por: { tarea: string; dueno: string }[];
  incongruencia: string | null;
}

export interface SenalBloqueo {
  bloquea: string; // persona
  a: string[]; // personas
  tareas_bloqueadas: string[];
  tareas_que_bloquean: string[];
}

export interface SenalFase {
  fase: string;
  nombre: string;
  fecha_limite: string;
  avance_promedio: number;
  proyeccion: string | null; // = p50 del Monte Carlo cuando hay historial
  en_riesgo: boolean;
  probabilidad_a_tiempo: number | null; // 0..1, Monte Carlo
  p50: string | null;
  p85: string | null;
  dias_historial: number;
  advertencia_prediccion: string | null;
}

export interface SenalPersona {
  persona: string;
  nombre: string;
  tareas: number;
  dias_sin_commit: number | null;
  va_bien: boolean;
}

export interface Senales {
  hoy: string;
  tareas: SenalTarea[];
  bloqueos: SenalBloqueo[];
  fases: SenalFase[];
  personas: SenalPersona[];
}

const DIA = 86_400_000;

export function hoyChihuahua(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chihuahua" }).format(new Date());
}

function aDia(iso: string): string {
  // Fecha local de Chihuahua de un ISO
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chihuahua" }).format(new Date(iso));
}

function diasEntre(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DIA);
}

function sumarDias(d: string, n: number): string {
  return new Date(Date.parse(d + "T00:00:00Z") + n * DIA).toISOString().slice(0, 10);
}

export function calcularSenales(datos: DatosProyecto, hoy: string = process.env.HOY_DEMO || hoyChihuahua()): Senales {
  const { proyecto: pj, actividad } = datos;
  const duenoDe = new Map(pj.tareas.map((t) => [t.id, t.dueno]));

  const tareas: SenalTarea[] = pj.tareas.map((t) => {
    const rama = actividad.ramas.find((r) => r.rama === t.evidencia?.rama);
    const commits = rama?.commits ?? [];
    const ultimo = commits.length ? commits.map((c) => aDia(c.fecha)).sort().reverse()[0] : null;
    const dias = ultimo ? diasEntre(ultimo, hoy) : null;
    const prInfo =
      (t.evidencia?.pr != null ? actividad.prs.find((p) => p.numero === t.evidencia.pr) : undefined) ??
      actividad.prs.find((p) => p.rama === t.evidencia?.rama);
    const vencida = t.estado !== "hecha" && diasEntre(t.fecha_limite, hoy) > 0;

    let incongruencia: string | null = null;
    if (t.estado !== "hecha" && t.avance >= 50 && !prInfo && (dias === null || dias >= 3)) {
      incongruencia = `Reporta ${t.avance}% pero ${dias === null ? "no hay commits" : `no hay commits en ${dias} días`} y no tiene PR.`;
    }

    return {
      tarea: t.id,
      titulo: t.titulo,
      dueno: t.dueno,
      fase: t.fase,
      estado: t.estado,
      avance: t.avance,
      fecha_limite: t.fecha_limite,
      rama: t.evidencia?.rama ?? "",
      rama_existe: rama?.existe ?? false,
      commits_total: commits.length,
      ultimo_commit: ultimo,
      dias_sin_commit: dias,
      pr: prInfo ? { numero: prInfo.numero, estado: prInfo.estado } : null,
      vencida,
      dias_vencida: vencida ? diasEntre(t.fecha_limite, hoy) : 0,
      bloqueada_por: t.bloqueada_por.map((id) => ({ tarea: id, dueno: duenoDe.get(id) ?? "?" })),
      incongruencia,
    };
  });

  // Quién bloquea a quién (solo tareas no hechas)
  const mapa = new Map<string, SenalBloqueo>();
  for (const t of pj.tareas) {
    if (t.estado === "hecha") continue;
    for (const id of t.bloqueada_por) {
      const bloqueadora = pj.tareas.find((x) => x.id === id);
      if (!bloqueadora || bloqueadora.estado === "hecha") continue;
      const b = mapa.get(bloqueadora.dueno) ?? { bloquea: bloqueadora.dueno, a: [], tareas_bloqueadas: [], tareas_que_bloquean: [] };
      if (!b.a.includes(t.dueno) && t.dueno !== bloqueadora.dueno) b.a.push(t.dueno);
      if (!b.tareas_bloqueadas.includes(t.id)) b.tareas_bloqueadas.push(t.id);
      if (!b.tareas_que_bloquean.includes(id)) b.tareas_que_bloquean.push(id);
      mapa.set(bloqueadora.dueno, b);
    }
  }
  const bloqueos = Array.from(mapa.values()).sort((x, y) => y.a.length - x.a.length);

  // Ritmo por fase: avance promedio / días transcurridos desde el inicio de la fase
  const fases: SenalFase[] = pj.fases.map((f, i) => {
    const ts = pj.tareas.filter((t) => t.fase === f.id);
    const avance = ts.length ? Math.round(ts.reduce((s, t) => s + t.avance, 0) / ts.length) : 0;
    const inicio = i === 0 ? pj.proyecto.fecha_inicio : pj.fases[i - 1].fecha_limite;
    const transcurridos = diasEntre(inicio, hoy);
    let proyeccion: string | null = null;
    if (avance >= 100) proyeccion = hoy;
    else if (transcurridos > 0 && avance > 0) {
      const ritmo = avance / transcurridos;
      proyeccion = sumarDias(hoy, Math.ceil((100 - avance) / ritmo));
    }
    // Monte Carlo: el avance logrado (en tareas) se reparte entre los días según los commits de cada día.
    const ramasFase = new Set(ts.map((t) => t.evidencia?.rama).filter(Boolean));
    const commitsPorDia = new Map<string, number>();
    for (const r of actividad.ramas) {
      if (!ramasFase.has(r.rama)) continue;
      for (const c of r.commits) {
        const d = aDia(c.fecha);
        if (d >= inicio && d <= hoy) commitsPorDia.set(d, (commitsPorDia.get(d) ?? 0) + 1);
      }
    }
    const logrado = ts.reduce((s, t) => s + t.avance / 100, 0);
    const restante = ts.reduce((s, t) => s + (100 - t.avance) / 100, 0);
    const totalCommits = Array.from(commitsPorDia.values()).reduce((s, x) => s + x, 0);
    const ritmo: number[] = [];
    if (transcurridos > 0) {
      for (let k = 0; k < transcurridos; k++) {
        const d = sumarDias(inicio, k + 1);
        ritmo.push(totalCommits > 0 ? (logrado * (commitsPorDia.get(d) ?? 0)) / totalCommits : 0);
      }
    }
    const pred = ts.length && transcurridos > 0 ? predecirFase({ hoy, fecha_limite: f.fecha_limite, trabajo_restante: restante, ritmo_diario: ritmo }) : null;
    if (pred?.p50) proyeccion = pred.p50;

    const en_riesgo =
      ts.length > 0 &&
      avance < 100 &&
      (pred ? pred.probabilidad_a_tiempo < 0.5 : proyeccion === null ? transcurridos > 0 : proyeccion > f.fecha_limite);
    return {
      fase: f.id,
      nombre: f.nombre,
      fecha_limite: f.fecha_limite,
      avance_promedio: avance,
      proyeccion,
      en_riesgo: transcurridos > 0 && en_riesgo,
      probabilidad_a_tiempo: pred?.probabilidad_a_tiempo ?? null,
      p50: pred?.p50 ?? null,
      p85: pred?.p85 ?? null,
      dias_historial: pred?.dias_historial ?? 0,
      advertencia_prediccion: pred?.advertencia ?? null,
    };
  });

  const personas: SenalPersona[] = pj.personas.map((p) => {
    const ts = tareas.filter((t) => t.dueno === p.id);
    const dias = ts.map((t) => t.dias_sin_commit).filter((d): d is number => d !== null);
    const min = dias.length ? Math.min(...dias) : null;
    const va_bien =
      ts.length > 0 &&
      ts.every((t) => !t.incongruencia && !t.vencida) &&
      min !== null &&
      min <= 1 &&
      !bloqueos.some((b) => b.bloquea === p.id);
    return { persona: p.id, nombre: p.nombre, tareas: ts.length, dias_sin_commit: min, va_bien };
  });

  return { hoy, tareas, bloqueos, fases, personas };
}
