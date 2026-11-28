export default function EvidenciaRevisada({
  items,
  rondas,
}: {
  items?: { herramienta: string; objetivo: string; hallazgo: string }[];
  rondas?: number;
}) {
  if (!items || items.length === 0) return null;
  return (
    <section className="rounded-lg border border-slate-200 border-l-4 border-l-slate-400 bg-white p-4 shadow-sm">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">
        Evidencia revisada{rondas ? ` (${rondas} rondas)` : ""}
      </h3>
      <ul className="space-y-2 text-sm">
        {items.map((e, k) => (
          <li key={k}>
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">{e.herramienta}</code>{" "}
            <span className="font-mono text-xs text-slate-500">{e.objetivo}</span>
            <p className="text-slate-700">{e.hallazgo}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
