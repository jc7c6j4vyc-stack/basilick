// Probabilidad de que una fase llegue a su fecha: Monte Carlo sobre el ritmo diario observado.
// Sin dependencias y con semilla fija: la misma entrada da siempre el mismo número (importante para la demo).
//
// Idea: el avance acumulado de la fase se reparte entre los días según los commits de cada día
// (los días sin commits aportan 0). Ese es el "ritmo diario" histórico. Luego se simulan miles de
// futuros remuestreando esos días hasta completar lo que falta, y se cuenta cuántos llegan a tiempo.

export interface EntradaPrediccion {
  hoy: string; // AAAA-MM-DD
  fecha_limite: string; // AAAA-MM-DD
  trabajo_restante: number; // en "tareas" (suma de (100 - avance) / 100)
  ritmo_diario: number[]; // tareas completadas por día, historial (incluye días en 0)
  simulaciones?: number;
  semilla?: number;
}

export interface ResultadoPrediccion {
  probabilidad_a_tiempo: number; // 0..1
  p50: string | null;
  p85: string | null;
  p95: string | null;
  dias_historial: number;
  advertencia: string | null;
}

const DIA = 86_400_000;
const MAX_DIAS = 365;

function sumarDias(d: string, n: number): string {
  return new Date(Date.parse(d + "T00:00:00Z") + n * DIA).toISOString().slice(0, 10);
}

function diasEntre(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DIA);
}

// mulberry32: generador pseudoaleatorio pequeño y determinista
function generador(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function predecirFase(e: EntradaPrediccion): ResultadoPrediccion {
  const n = e.simulaciones ?? 5000;
  const azar = generador(e.semilla ?? 20261128);
  const historial = e.ritmo_diario;
  const dias_historial = historial.length;
  const margen = diasEntre(e.hoy, e.fecha_limite);

  if (e.trabajo_restante <= 0) {
    return { probabilidad_a_tiempo: 1, p50: e.hoy, p85: e.hoy, p95: e.hoy, dias_historial, advertencia: null };
  }

  const total = historial.reduce((s, x) => s + x, 0);
  if (dias_historial === 0 || total <= 0) {
    return {
      probabilidad_a_tiempo: 0,
      p50: null,
      p85: null,
      p95: null,
      dias_historial,
      advertencia: "Sin avance registrado en el historial: a este ritmo la fase no termina.",
    };
  }

  const duraciones: number[] = [];
  let a_tiempo = 0;
  for (let s = 0; s < n; s++) {
    let restante = e.trabajo_restante;
    let dias = 0;
    while (restante > 1e-9 && dias < MAX_DIAS) {
      restante -= historial[Math.floor(azar() * dias_historial)];
      dias++;
    }
    duraciones.push(dias);
    if (dias <= margen) a_tiempo++;
  }
  duraciones.sort((x, y) => x - y);
  const percentil = (p: number) => {
    const d = duraciones[Math.min(duraciones.length - 1, Math.floor(p * duraciones.length))];
    return d >= MAX_DIAS ? null : sumarDias(e.hoy, d);
  };

  return {
    probabilidad_a_tiempo: Math.round((a_tiempo / n) * 100) / 100,
    p50: percentil(0.5),
    p85: percentil(0.85),
    p95: percentil(0.95),
    dias_historial,
    advertencia: dias_historial < 10 ? `Historial corto (${dias_historial} días): tomar la probabilidad con cautela.` : null,
  };
}
