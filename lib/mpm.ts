import { Task, TaskResult, MPMResult } from "./types";

/**
 * Calcule le planning MPM (Méthode des Potentiels Métra) pour un ensemble de tâches.
 *
 * Étapes :
 *  1. Validation des données (doublons, prédécesseurs inconnus).
 *  2. Tri topologique (algorithme de Kahn) — détecte aussi les circuits.
 *  3. Calcul "avant" (forward pass) : dates au plus tôt ES/EF.
 *  4. Calcul "arrière" (backward pass) : dates au plus tard LS/LF.
 *  5. Marges totale et libre, détection des tâches critiques.
 *  6. Reconstruction du ou des chemins critiques.
 */
export function computeMPM(tasks: Task[]): MPMResult {
  const errors: string[] = [];

  // --- 1. Validation -------------------------------------------------------
  const ids = tasks.map((t) => t.id.trim()).filter(Boolean);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicates.length > 0) {
    errors.push(
      `Identifiant(s) de tâche dupliqué(s) : ${Array.from(new Set(duplicates)).join(", ")}.`
    );
  }

  const taskMap = new Map(tasks.map((t) => [t.id, t]));

  for (const t of tasks) {
    if (!t.id.trim()) {
      errors.push("Une tâche a un identifiant vide.");
    }
    if (t.duration < 0 || Number.isNaN(t.duration)) {
      errors.push(`La tâche "${t.id || "?"}" a une durée invalide.`);
    }
    for (const p of t.predecessors) {
      if (p === t.id) {
        errors.push(`La tâche "${t.id}" ne peut pas être son propre prédécesseur.`);
      } else if (!taskMap.has(p)) {
        errors.push(`La tâche "${t.id}" référence un prédécesseur inconnu : "${p}".`);
      }
    }
  }

  if (errors.length > 0) {
    return { tasks: [], projectDuration: 0, criticalPaths: [], errors };
  }

  if (tasks.length === 0) {
    return { tasks: [], projectDuration: 0, criticalPaths: [], errors: [] };
  }

  // --- Graphe des successeurs ----------------------------------------------
  const successors = new Map<string, string[]>();
  tasks.forEach((t) => successors.set(t.id, []));
  tasks.forEach((t) => {
    t.predecessors.forEach((p) => successors.get(p)!.push(t.id));
  });

  // --- 2. Tri topologique (Kahn) -------------------------------------------
  const remainingIndegree = new Map<string, number>();
  tasks.forEach((t) => remainingIndegree.set(t.id, t.predecessors.length));

  const queue: string[] = tasks
    .filter((t) => t.predecessors.length === 0)
    .map((t) => t.id);
  const order: string[] = [];

  while (queue.length > 0) {
    const id = queue.shift()!;
    order.push(id);
    for (const s of successors.get(id)!) {
      const next = remainingIndegree.get(s)! - 1;
      remainingIndegree.set(s, next);
      if (next === 0) queue.push(s);
    }
  }

  if (order.length !== tasks.length) {
    return {
      tasks: [],
      projectDuration: 0,
      criticalPaths: [],
      errors: [
        "Le réseau contient un circuit (boucle de dépendances) : le planning ne peut pas être calculé. Vérifiez les antériorités saisies.",
      ],
    };
  }

  // --- 3. Calcul au plus tôt (forward pass) --------------------------------
  const ES = new Map<string, number>();
  const EF = new Map<string, number>();

  for (const id of order) {
    const t = taskMap.get(id)!;
    const es =
      t.predecessors.length === 0
        ? 0
        : Math.max(...t.predecessors.map((p) => EF.get(p)!));
    ES.set(id, es);
    EF.set(id, es + t.duration);
  }

  const projectDuration = Math.max(0, ...Array.from(EF.values()));

  // --- 4. Calcul au plus tard (backward pass) ------------------------------
  const LF = new Map<string, number>();
  const LS = new Map<string, number>();

  for (let i = order.length - 1; i >= 0; i--) {
    const id = order[i];
    const t = taskMap.get(id)!;
    const succ = successors.get(id)!;
    const lf =
      succ.length === 0 ? projectDuration : Math.min(...succ.map((s) => LS.get(s)!));
    LF.set(id, lf);
    LS.set(id, lf - t.duration);
  }

  // --- 5. Marges et criticité ------------------------------------------------
  const results: TaskResult[] = tasks.map((t) => {
    const es = ES.get(t.id)!;
    const ef = EF.get(t.id)!;
    const ls = LS.get(t.id)!;
    const lf = LF.get(t.id)!;
    const totalFloat = ls - es;

    const succ = successors.get(t.id)!;
    const freeFloat =
      succ.length === 0
        ? totalFloat
        : Math.min(...succ.map((s) => ES.get(s)!)) - ef;

    return {
      ...t,
      earliestStart: es,
      earliestFinish: ef,
      latestStart: ls,
      latestFinish: lf,
      totalFloat,
      freeFloat,
      // tolérance pour les imprécisions flottantes
      isCritical: totalFloat <= 1e-9,
    };
  });

  const resultMap = new Map(results.map((r) => [r.id, r]));

  // --- 6. Reconstruction du/des chemin(s) critique(s) ------------------------
  const criticalPaths: string[][] = [];
  const sources = results.filter(
    (r) => r.predecessors.length === 0 && r.isCritical
  );

  function extend(id: string, path: string[]) {
    const current = resultMap.get(id)!;
    const newPath = [...path, id];
    const criticalSuccessors = successors
      .get(id)!
      .filter((s) => {
        const sr = resultMap.get(s)!;
        return sr.isCritical && Math.abs(sr.earliestStart - current.earliestFinish) <= 1e-9;
      });

    if (criticalSuccessors.length === 0) {
      criticalPaths.push(newPath);
    } else {
      criticalSuccessors.forEach((s) => extend(s, newPath));
    }
  }

  sources.forEach((s) => extend(s.id, []));

  return { tasks: results, projectDuration, criticalPaths, errors: [] };
}

/** Jeu de données d'exemple (classique dans les manuels d'ordonnancement). */
export const SAMPLE_TASKS: Task[] = [
  { id: "A", name: "Étude de faisabilité", duration: 3, predecessors: [] },
  { id: "B", name: "Recherche de financement", duration: 4, predecessors: [] },
  { id: "C", name: "Conception technique", duration: 5, predecessors: ["A"] },
  { id: "D", name: "Choix des fournisseurs", duration: 2, predecessors: ["A", "B"] },
  { id: "E", name: "Achat des matériaux", duration: 4, predecessors: ["D"] },
  { id: "F", name: "Fabrication", duration: 6, predecessors: ["C", "E"] },
  { id: "G", name: "Contrôle qualité", duration: 2, predecessors: ["F"] },
  { id: "H", name: "Formation des équipes", duration: 3, predecessors: ["C"] },
  { id: "I", name: "Livraison", duration: 1, predecessors: ["G", "H"] },
];

/**
 * Exercice à 17 tâches (A à Q), couramment utilisé en BTS/DCG pour
 * l'entraînement à la MPM. Les résultats produits par `computeMPM` sur ce
 * jeu de données (durée totale = 140, chemin critique M → I → K → G → B)
 * ont été vérifiés un par un contre une correction de référence.
 */
export const EXO17_TASKS: Task[] = [
  { id: "A", name: "", duration: 35, predecessors: [] },
  { id: "B", name: "", duration: 25, predecessors: ["G", "J"] },
  { id: "C", name: "", duration: 40, predecessors: ["H"] },
  { id: "D", name: "", duration: 15, predecessors: ["F"] },
  { id: "E", name: "", duration: 20, predecessors: ["F"] },
  { id: "F", name: "", duration: 10, predecessors: ["K"] },
  { id: "G", name: "", duration: 15, predecessors: ["K", "O"] },
  { id: "H", name: "", duration: 15, predecessors: ["A"] },
  { id: "I", name: "", duration: 50, predecessors: ["M"] },
  { id: "J", name: "", duration: 20, predecessors: ["H", "L"] },
  { id: "K", name: "", duration: 20, predecessors: ["H", "I"] },
  { id: "L", name: "", duration: 10, predecessors: ["A"] },
  { id: "M", name: "", duration: 30, predecessors: [] },
  { id: "N", name: "", duration: 15, predecessors: ["M", "I"] },
  { id: "O", name: "", duration: 10, predecessors: ["A"] },
  { id: "P", name: "", duration: 30, predecessors: ["Q"] },
  { id: "Q", name: "", duration: 10, predecessors: ["N"] },
];
