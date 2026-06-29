/**
 * Une liaison (arc) p → t est dite "redondante" si elle est déjà impliquée
 * par transitivité via un autre prédécesseur de t.
 *
 * Exemple : si C a pour prédécesseurs déclarés A et B, et que A précède déjà
 * B (donc A → B → C existe), alors la flèche directe A → C n'apporte aucune
 * contrainte supplémentaire : start(C) ≥ finish(B) ≥ finish(A) est déjà
 * garanti par la chaîne A → B → C. Cette propriété est vraie quelles que
 * soient les durées (elles sont toutes ≥ 0), donc la suppression de cette
 * flèche ne change jamais les dates, marges ou tâches critiques calculées —
 * elle ne change que le tracé du graphe, conformément à la convention MPM
 * enseignée (on ne représente que les antériorités immédiates).
 */

interface TaskLike {
  id: string;
  predecessors: string[];
}

/** Pour chaque tâche, l'ensemble des tâches atteignables en aval (descendants). */
export function computeDescendants(tasks: TaskLike[]): Map<string, Set<string>> {
  const successors = new Map<string, string[]>();
  tasks.forEach((t) => successors.set(t.id, []));
  tasks.forEach((t) => {
    t.predecessors.forEach((p) => successors.get(p)?.push(t.id));
  });

  const memo = new Map<string, Set<string>>();

  function dfs(id: string): Set<string> {
    if (memo.has(id)) return memo.get(id)!;
    const result = new Set<string>();
    memo.set(id, result);
    for (const s of successors.get(id) ?? []) {
      result.add(s);
      for (const d of dfs(s)) result.add(d);
    }
    return result;
  }

  tasks.forEach((t) => dfs(t.id));
  return memo;
}

/**
 * Renvoie l'ensemble des arcs redondants, sous forme de clés "p->t",
 * à exclure du tracé du graphe (mais jamais du calcul des dates : le calcul
 * MPM reste basé sur la liste complète des antériorités saisies).
 */
export function getRedundantArcs(tasks: TaskLike[]): Set<string> {
  const descendants = computeDescendants(tasks);
  const redundant = new Set<string>();

  for (const t of tasks) {
    for (const p of t.predecessors) {
      const impliedByAnotherPredecessor = t.predecessors.some(
        (q) => q !== p && descendants.get(p)?.has(q)
      );
      if (impliedByAnotherPredecessor) {
        redundant.add(`${p}->${t.id}`);
      }
    }
  }

  return redundant;
}
