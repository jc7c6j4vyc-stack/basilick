export default function EvidenciaRevisada({
  items,
  rondas,
}: {
  items?: { herramienta: string; objetivo: string; hallazgo: string }[];
  rondas?: number;
}) {
  if (!items || items.length === 0) return null;
  return (
    <section className="rounded-xl border border-bk-border bg-bk-surface p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-medium text-zinc-300">
        Evidencia revisada{rondas ? ` (${rondas} rondas)` : ""}
      </h3>
      <ul className="space-y-2 text-sm">
        {items.map((e, k) => (
          <li key={k}>
            <code className="rounded bg-bk-surface-2 px-1.5 py-0.5 text-xs font-semibold">{e.herramienta}</code>{" "}
            <span className="font-mono text-xs text-bk-muted">{e.objetivo}</span>
            <p className="text-zinc-300">{e.hallazgo}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
