"use client";

import { Task } from "@/lib/types";

interface TaskEditorProps {
  tasks: Task[];
  onChange: (tasks: Task[]) => void;
}

function nextId(existing: string[]): string {
  let n = 1;
  let candidate = `T${n}`;
  while (existing.includes(candidate)) {
    n += 1;
    candidate = `T${n}`;
  }
  return candidate;
}

export default function TaskEditor({ tasks, onChange }: TaskEditorProps) {
  function updateTask(index: number, patch: Partial<Task>) {
    const next = tasks.map((t, i) => (i === index ? { ...t, ...patch } : t));
    onChange(next);
  }

  function togglePredecessor(index: number, predId: string) {
    const t = tasks[index];
    const has = t.predecessors.includes(predId);
    const predecessors = has
      ? t.predecessors.filter((p) => p !== predId)
      : [...t.predecessors, predId];
    updateTask(index, { predecessors });
  }

  function addTask() {
    const id = nextId(tasks.map((t) => t.id));
    onChange([...tasks, { id, name: "", duration: 1, predecessors: [] }]);
  }

  function removeTask(index: number) {
    const removedId = tasks[index].id;
    const next = tasks
      .filter((_, i) => i !== index)
      .map((t) => ({
        ...t,
        predecessors: t.predecessors.filter((p) => p !== removedId),
      }));
    onChange(next);
  }

  return (
    <div className="rounded-lg border border-ink/10 bg-paper-panel overflow-hidden">
      <div className="flex items-center justify-between bg-ink px-5 py-3">
        <h2 className="font-display text-sm font-semibold tracking-wide text-paper uppercase">
          Tâches du projet
        </h2>
        <span className="font-mono text-xs text-paper/60">
          {tasks.length} tâche{tasks.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink/10 text-left text-xs uppercase tracking-wide text-ink/50">
              <th className="px-4 py-2 font-display font-medium w-20">Id</th>
              <th className="px-4 py-2 font-display font-medium">Désignation</th>
              <th className="px-4 py-2 font-display font-medium w-28">Durée</th>
              <th className="px-4 py-2 font-display font-medium">Antériorités</th>
              <th className="px-4 py-2 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t, i) => (
              <tr
                key={i}
                className="border-b border-ink/5 last:border-b-0 hover:bg-ink/[0.03] transition-colors"
              >
                <td className="px-4 py-2.5 align-top">
                  <input
                    value={t.id}
                    onChange={(e) => updateTask(i, { id: e.target.value.trim() })}
                    className="w-16 rounded border border-ink/15 bg-white px-2 py-1 font-mono text-sm font-medium text-ink focus:border-critical focus:outline-none"
                    aria-label="Identifiant de la tâche"
                  />
                </td>
                <td className="px-4 py-2.5 align-top">
                  <input
                    value={t.name}
                    placeholder="Nom de la tâche"
                    onChange={(e) => updateTask(i, { name: e.target.value })}
                    className="w-full min-w-[180px] rounded border border-ink/15 bg-white px-2 py-1 text-sm text-ink focus:border-critical focus:outline-none"
                    aria-label="Nom de la tâche"
                  />
                </td>
                <td className="px-4 py-2.5 align-top">
                  <input
                    type="number"
                    min={0}
                    value={t.duration}
                    onChange={(e) =>
                      updateTask(i, { duration: Number(e.target.value) })
                    }
                    className="w-20 rounded border border-ink/15 bg-white px-2 py-1 font-mono text-sm text-ink focus:border-critical focus:outline-none"
                    aria-label="Durée de la tâche"
                  />
                </td>
                <td className="px-4 py-2.5 align-top">
                  <div className="flex flex-wrap gap-1.5 max-w-md">
                    {tasks
                      .filter((other) => other.id !== t.id && other.id.trim())
                      .map((other) => {
                        const active = t.predecessors.includes(other.id);
                        return (
                          <button
                            key={other.id}
                            type="button"
                            onClick={() => togglePredecessor(i, other.id)}
                            aria-pressed={active}
                            className={`rounded-full px-2.5 py-1 font-mono text-xs border transition-colors ${
                              active
                                ? "bg-ink text-paper border-ink"
                                : "bg-white text-ink/60 border-ink/15 hover:border-ink/40"
                            }`}
                          >
                            {other.id}
                          </button>
                        );
                      })}
                    {tasks.filter((other) => other.id !== t.id && other.id.trim())
                      .length === 0 && (
                      <span className="text-xs text-ink/40">
                        Aucune autre tâche disponible
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5 align-top text-right">
                  <button
                    type="button"
                    onClick={() => removeTask(i)}
                    aria-label={`Supprimer la tâche ${t.id}`}
                    className="text-ink/40 hover:text-critical transition-colors"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-ink/10 px-4 py-3">
        <button
          type="button"
          onClick={addTask}
          className="rounded-md bg-ink px-4 py-2 font-display text-sm font-medium text-paper hover:bg-ink-soft transition-colors"
        >
          + Ajouter une tâche
        </button>
      </div>
    </div>
  );
}
