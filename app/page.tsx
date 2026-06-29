"use client";

import { useMemo, useState } from "react";
import { Task } from "@/lib/types";
import { computeMPM, SAMPLE_TASKS, EXO17_TASKS } from "@/lib/mpm";
import TaskEditor from "@/components/TaskEditor";
import SummaryCards from "@/components/SummaryCards";
import MPMGraph from "@/components/MPMGraph";
import TaskTable from "@/components/TaskTable";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS);

  const result = useMemo(() => computeMPM(tasks), [tasks]);

  return (
    <main className="min-h-screen bg-paper">
      {/* Bandeau d'en-tête — esprit "table à dessin" */}
      <header className="relative overflow-hidden bg-ink-deep">
        <div className="absolute inset-0 bg-blueprint bg-grid opacity-60" />
        <div className="relative mx-auto max-w-6xl px-6 py-12">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-critical">
            Ordonnancement de projet · Recherche Opérationnelle · 1958
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-paper">
            Méthode des Potentiels Métra (MPM)
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-paper/70 font-body leading-relaxed">
            Saisissez vos tâches et leurs antériorités : l&apos;application calcule
            les dates au plus tôt et au plus tard, les marges totale et libre, et
            trace le chemin critique — selon la méthode développée par Bernard Roy.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setTasks(SAMPLE_TASKS)}
              className="rounded-md border border-paper/20 px-4 py-2 font-display text-sm font-medium text-paper hover:bg-paper/10 transition-colors"
            >
              Charger l&apos;exemple simple
            </button>
            <button
              type="button"
              onClick={() => setTasks(EXO17_TASKS)}
              className="rounded-md border border-paper/20 px-4 py-2 font-display text-sm font-medium text-paper hover:bg-paper/10 transition-colors"
            >
              Charger l&apos;exercice à 17 tâches
            </button>
            <button
              type="button"
              onClick={() => setTasks([])}
              className="rounded-md border border-paper/20 px-4 py-2 font-display text-sm font-medium text-paper hover:bg-paper/10 transition-colors"
            >
              Tout effacer
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        <TaskEditor tasks={tasks} onChange={setTasks} />

        {result.errors.length > 0 && (
          <div className="rounded-lg border border-critical/30 bg-critical-soft px-5 py-4">
            <p className="font-display text-sm font-semibold text-critical mb-1.5">
              Calcul impossible
            </p>
            <ul className="list-disc list-inside text-sm text-ink/80 space-y-0.5 font-body">
              {result.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {result.errors.length === 0 && result.tasks.length > 0 && (
          <>
            <SummaryCards result={result} />
            <MPMGraph results={result.tasks} />
            <TaskTable results={result.tasks} />
          </>
        )}
      </div>

      <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-ink/40 font-body">
        MPM (Méthode des Potentiels Métra) — méthode d&apos;ordonnancement par
        graphe de tâches (tâches = nœuds, antériorités = flèches), distincte du
        PERT américain (tâches = flèches). Développée en France par Bernard Roy
        en 1958.
      </footer>
    </main>
  );
}
