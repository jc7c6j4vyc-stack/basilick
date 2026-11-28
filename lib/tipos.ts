// Contratos del §7 de CLAUDE.md. Cambios: solo con aprobación de sinaloa10.

export type EstadoTarea = "pendiente" | "en_progreso" | "bloqueada" | "hecha";

export interface Proyecto {
  id: string;
  nombre: string;
  agencia: string;
  cliente?: string;
  meta: string;
  fecha_inicio: string; // AAAA-MM-DD
  fecha_entrega: string;
}

export interface Fase {
  id: string;
  nombre: string;
  fecha_limite: string;
  compuerta: string;
}

export interface Persona {
  id: string;
  nombre: string;
  autor_git: string;
  rol: string;
}

export interface Evidencia {
  rama: string;
  pr: number | null;
}

export interface Tarea {
  id: string;
  titulo: string;
  fase: string;
  dueno: string;
  fecha_limite: string;
  estado: EstadoTarea;
  avance: number; // 0..100; hecha => 100
  bloqueada_por: string[];
  nota_bloqueo: string | null;
  evidencia: Evidencia;
  ultimo_reporte: string;
}

export interface ProyectoJson {
  proyecto: Proyecto;
  fases: Fase[];
  personas: Persona[];
  tareas: Tarea[];
}

// reportes/AAAA-MM-DD-<persona>.md
export interface Reporte {
  archivo: string;
  persona: string;
  fecha: string;
  tareas: string[];
  cuerpo: string; // markdown sin el frontmatter
}

// Actividad real de GitHub (o su copia en respaldo/actividad.json)
export interface CommitInfo {
  sha: string;
  autor: string;
  fecha: string; // ISO
  mensaje: string;
}

export interface PrInfo {
  numero: number;
  titulo: string;
  rama: string;
  estado: "open" | "closed" | "merged";
  autor: string;
  creado: string;
}

export interface RamaActividad {
  rama: string;
  existe: boolean;
  commits: CommitInfo[]; // más recientes primero
}

export interface Actividad {
  generado: string; // ISO
  ramas: RamaActividad[];
  prs: PrInfo[];
}

// estado/analisis.json: lo escribe el motor (GitHub Action) en el repo; la ventana solo lo lee.
export type AnalisisGuardado = AnalisisSI & { generado?: string; commit_analizado?: string; modelo?: string };

export interface DatosProyecto {
  fuente: "github" | "respaldo";
  aviso_fuente?: string; // p. ej. "GitHub falló; usando respaldo"
  proyecto: ProyectoJson;
  reportes: Reporte[];
  actividad: Actividad;
  analisis?: AnalisisGuardado | null; // último análisis del motor guardado en el repo
}

// Salida de la SI (JSON que pinta la UI)
export interface AnalisisSI {
  estado_general: "en_tiempo" | "en_riesgo" | "atrasado";
  resumen: string;
  incongruencias: { persona: string; tarea: string; reportado: string; evidencia: string; lectura: string }[];
  dependencias: { bloquea: string; a: string[]; tareas: string[]; impacto: string }[];
  riesgo_fases: {
    fase: string;
    fecha_limite: string;
    proyeccion: string;
    por_que: string;
    probabilidad_a_tiempo?: number; // 0..1 (Monte Carlo); -1 si no hay dato
    p50?: string;
    p85?: string;
  }[];
  necesitan_ayuda: { persona: string; por_que: string; sugerencia: string }[];
  avisos: { orden: number; a: string; tipo: "persona" | "gerencia"; mensaje: string; condicion?: string }[];
  va_bien: { persona: string; por_que: string }[];
  // Los agrega el motor en código (no la SI):
  evidencia_revisada?: { herramienta: string; objetivo: string; hallazgo: string }[];
  rondas?: number;
}
