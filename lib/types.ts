/**
 * Une tâche telle que saisie par l'utilisateur.
 * - id : identifiant court et unique (ex. "A", "T1"...)
 * - duration : durée de la tâche, exprimée dans l'unité de temps choisie
 *   (jours, semaines...). L'application reste agnostique de l'unité.
 * - predecessors : identifiants des tâches qui doivent être terminées
 *   avant que celle-ci puisse commencer (contraintes d'antériorité).
 */
export interface Task {
  id: string;
  name: string;
  duration: number;
  predecessors: string[];
}

/**
 * Résultat du calcul MPM pour une tâche donnée.
 *
 * - earliestStart / earliestFinish : dates au plus tôt (calcul "avant", forward pass)
 * - latestStart / latestFinish     : dates au plus tard (calcul "arrière", backward pass)
 * - totalFloat  (marge totale)    : retard maximal possible sur la tâche sans
 *   retarder la fin du projet
 * - freeFloat   (marge libre)     : retard maximal possible sans retarder le
 *   démarrage au plus tôt des tâches suivantes
 * - isCritical                    : vrai si la marge totale est nulle
 */
export interface TaskResult extends Task {
  earliestStart: number;
  earliestFinish: number;
  latestStart: number;
  latestFinish: number;
  totalFloat: number;
  freeFloat: number;
  isCritical: boolean;
}

export interface MPMResult {
  tasks: TaskResult[];
  projectDuration: number;
  /** Un ou plusieurs chemins critiques, chacun étant une liste ordonnée d'ids de tâches */
  criticalPaths: string[][];
  errors: string[];
}
