"use client";

import { MPMResult } from "@/lib/types";

interface SummaryCardsProps {
  result: MPMResult;
}

export default function SummaryCards({ result }: SummaryCardsProps) {
  const nbCritical = result.tasks.filter((t) => t.isCritical).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard
        label="Durée du projet"
        value={result.projectDuration}
        unit="unités de temps"
        accent="ink"
      />
      <StatCard
        label="Tâches critiques"
        value={nbCritical}
        unit={`sur ${result.tasks.length} tâche${result.tasks.length === 1 ? "" : "s"}`}
        accent="critical"
      />
      <div className="rounded-lg border border-ink/10 bg-paper-panel p-5">
        <p className="font-display text-xs font-semibold uppercase tracking-wide text-ink/50">
          Chemin{result.criticalPaths.length > 1 ? "s" : ""} critique
          {result.criticalPaths.length > 1 ? "s" : ""}
        </p>
        <div className="mt-2 space-y-1.5">
          {result.criticalPaths.length === 0 && (
            <p className="text-sm text-ink/40">—</p>
          )}
          {result.criticalPaths.map((path, i) => (
            <p key={i} className="font-mono text-sm text-critical font-medium">
              {path.join(" → ")}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  unit,
  accent,
}: {
  label: string;
  value: number;
  unit: string;
  accent: "ink" | "critical";
}) {
  return (
    <div className="rounded-lg border border-ink/10 bg-paper-panel p-5">
      <p className="font-display text-xs font-semibold uppercase tracking-wide text-ink/50">
        {label}
      </p>
      <p
        className={`mt-1 font-display text-4xl font-bold ${
          accent === "critical" ? "text-critical" : "text-ink"
        }`}
      >
        {value}
      </p>
      <p className="text-xs text-ink/40 font-body">{unit}</p>
    </div>
  );
}
