import { TaskResult } from "./types";

export interface NodePosition {
  id: string;
  x: number;
  y: number;
  col: number;
  row: number;
}

export interface GraphLayout {
  positions: Map<string, NodePosition>;
  width: number;
  height: number;
  colWidth: number;
  rowHeight: number;
}

/**
 * Place chaque tâche sur une colonne correspondant à son niveau topologique
 * (0 si aucun prédécesseur, sinon 1 + niveau max des prédécesseurs), puis
 * ordonne les tâches de chaque colonne par "barycentre" des lignes de leurs
 * prédécesseurs afin de limiter les croisements de flèches.
 */
export function computeGraphLayout(
  tasks: TaskResult[],
  colWidth = 248,
  rowHeight = 168
): GraphLayout {
  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const levelCache = new Map<string, number>();

  function levelOf(id: string, guard: Set<string> = new Set()): number {
    if (levelCache.has(id)) return levelCache.get(id)!;
    if (guard.has(id)) return 0; // sécurité anti-boucle, ne devrait pas arriver (validé amont)
    guard.add(id);
    const t = taskMap.get(id)!;
    const lvl =
      t.predecessors.length === 0
        ? 0
        : Math.max(...t.predecessors.map((p) => levelOf(p, guard))) + 1;
    levelCache.set(id, lvl);
    return lvl;
  }

  tasks.forEach((t) => levelOf(t.id));

  const maxLevel = Math.max(0, ...Array.from(levelCache.values()));
  const byLevel: string[][] = Array.from({ length: maxLevel + 1 }, () => []);
  tasks.forEach((t) => byLevel[levelCache.get(t.id)!].push(t.id));

  const row = new Map<string, number>();

  for (let l = 0; l <= maxLevel; l++) {
    const idsInLevel = byLevel[l];
    const withBary = idsInLevel.map((id) => {
      const preds = taskMap.get(id)!.predecessors;
      const bary =
        preds.length === 0
          ? row.size === 0
            ? 0
            : idsInLevel.indexOf(id)
          : preds.reduce((sum, p) => sum + (row.get(p) ?? 0), 0) / preds.length;
      return { id, bary };
    });
    withBary.sort((a, b) => a.bary - b.bary || a.id.localeCompare(b.id));
    withBary.forEach((item, idx) => row.set(item.id, idx));
  }

  const positions = new Map<string, NodePosition>();
  const rowsPerLevel = byLevel.map((ids) => ids.length);
  const maxRows = Math.max(1, ...rowsPerLevel);

  tasks.forEach((t) => {
    const col = levelCache.get(t.id)!;
    const r = row.get(t.id)!;
    positions.set(t.id, {
      id: t.id,
      x: col * colWidth + 32,
      y: r * rowHeight + 32,
      col,
      row: r,
    });
  });

  return {
    positions,
    width: (maxLevel + 1) * colWidth + 64,
    height: maxRows * rowHeight + 64,
    colWidth,
    rowHeight,
  };
}
