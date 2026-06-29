"use client";

import { TaskResult } from "@/lib/types";

interface TaskTableProps {
  results: TaskResult[];
}

function Cell({ children, mono = true }: { children: React.ReactNode; mono?: boolean }) {
  return (
    <td className={`px-3 py-2.5 text-sm ${mono ? "font-mono" : ""}`}>{children}</td>
  );
}

export default function TaskTable({ results }: TaskTableProps) {
  return (
    <div className="rounded-lg border border-ink/10 bg-paper-panel overflow-hidden">
      <div className="bg-ink px-5 py-3">
        <h2 className="font-display text-sm font-semibold tracking-wide text-paper uppercase">
          Tableau d&apos;ordonnancement
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/50">
              <th className="px-3 py-2 font-display font-medium">Tâche</th>
              <th className="px-3 py-2 font-display font-medium">Durée</th>
              <th className="px-3 py-2 font-display font-medium" title="Date de début au plus tôt">
                ES
              </th>
              <th className="px-3 py-2 font-display font-medium" title="Date de fin au plus tôt">
                EF
              </th>
              <th className="px-3 py-2 font-display font-medium" title="Date de début au plus tard">
                LS
              </th>
              <th className="px-3 py-2 font-display font-medium" title="Date de fin au plus tard">
                LF
              </th>
              <th className="px-3 py-2 font-display font-medium" title="Marge totale">
                MT
              </th>
              <th className="px-3 py-2 font-display font-medium" title="Marge libre">
                ML
              </th>
              <th className="px-3 py-2 font-display font-medium">Critique</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr
                key={r.id}
                className={`border-b border-ink/5 last:border-b-0 ${
                  r.isCritical ? "bg-critical-soft/40" : ""
                }`}
              >
                <td className="px-3 py-2.5 text-sm">
                  <span className="font-mono font-semibold text-ink">{r.id}</span>
                  {r.name && (
                    <span className="text-ink/60"> · {r.name}</span>
                  )}
                </td>
                <Cell>{r.duration}</Cell>
                <Cell>{r.earliestStart}</Cell>
                <Cell>{r.earliestFinish}</Cell>
                <Cell>{r.latestStart}</Cell>
                <Cell>{r.latestFinish}</Cell>
                <Cell>{r.totalFloat}</Cell>
                <Cell>{r.freeFloat}</Cell>
                <td className="px-3 py-2.5 text-sm">
                  {r.isCritical ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-critical/10 px-2.5 py-0.5 font-display text-xs font-semibold text-critical">
                      ● critique
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slack/10 px-2.5 py-0.5 font-display text-xs font-medium text-slack">
                      marge {r.totalFloat}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-ink/10 px-5 py-3 text-xs text-ink/50 font-body leading-relaxed">
        <strong className="text-ink/70">ES</strong> début au plus tôt ·{" "}
        <strong className="text-ink/70">EF</strong> fin au plus tôt ·{" "}
        <strong className="text-ink/70">LS</strong> début au plus tard ·{" "}
        <strong className="text-ink/70">LF</strong> fin au plus tard ·{" "}
        <strong className="text-ink/70">MT</strong> marge totale ·{" "}
        <strong className="text-ink/70">ML</strong> marge libre
      </div>
    </div>
  );
}
