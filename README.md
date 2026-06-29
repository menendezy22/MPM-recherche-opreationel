# MPM — Méthode des Potentiels Métra

Application Next.js (App Router, TypeScript, Tailwind CSS) qui implémente la
**Méthode des Potentiels Métra (MPM)**, outil d'ordonnancement de projet
développé par Bernard Roy en 1958, où les tâches sont représentées par des
nœuds (boîtes) reliés par des flèches d'antériorité.

## Fonctionnalités

- **Saisie des tâches** : identifiant, désignation, durée, antériorités
  (sélection des prédécesseurs par simple clic).
- **Calcul automatique** (recalcul à chaque modification) :
  - dates au plus tôt (ES / EF — *forward pass*)
  - dates au plus tard (LS / LF — *backward pass*)
  - marge totale (MT) et marge libre (ML)
  - détection des tâches critiques (marge totale nulle)
  - reconstruction du ou des chemins critiques
- **Détection d'erreurs** : prédécesseur inconnu, identifiants dupliqués,
  circuit dans le graphe (boucle de dépendances).
- **Visualisation du réseau** : graphe SVG avec boîtes MPM (ES/EF/LS/LF,
  durée, marges) et tracé du chemin critique en rouge. Les liaisons
  d'antériorité **redondantes** (déjà impliquées par transitivité, ex. A → C
  quand A → B → C existe déjà) sont détectées et peuvent être masquées via
  une case à cocher — **décochée par défaut**, pour afficher toutes les
  antériorités telles que saisies (certaines corrections de référence
  conservent volontairement ces liaisons).
- **Tableau d'ordonnancement** complet, exportable visuellement.
- Un exemple de jeu de données est chargé par défaut (bouton *"Charger
  l'exemple simple"* pour le restaurer). Un second jeu de données — un
  exercice classique à 17 tâches (A à Q) — est disponible via *"Charger
  l'exercice à 17 tâches"* : les résultats produits (durée totale 140,
  chemin critique M → I → K → G → B) ont été vérifiés tâche par tâche
  contre une correction de référence. *"Tout effacer"* permet de repartir
  de zéro.

## Démarrage

```bash
npm install
npm run dev
```

Puis ouvrez [http://localhost:3000](http://localhost:3000).

Pour un build de production :

```bash
npm run build
npm run start
```

## Structure du projet

```
app/
  layout.tsx        Layout racine (polices, métadonnées)
  page.tsx           Page principale (état de l'application)
  globals.css        Styles globaux + import des polices
components/
  TaskEditor.tsx      Édition des tâches (CRUD + antériorités)
  SummaryCards.tsx    Indicateurs clés (durée, tâches critiques, chemin critique)
  MPMGraph.tsx        Graphe SVG du réseau MPM
  TaskTable.tsx       Tableau des dates et marges
lib/
  types.ts            Types Task / TaskResult / MPMResult
  mpm.ts              Algorithme de calcul (tri topologique, ES/EF/LS/LF, marges)
  layout.ts           Calcul de la disposition du graphe (niveaux, anti-croisement)
  redundancy.ts       Détection des liaisons d'antériorité redondantes (transitives)
```

## Notes sur l'algorithme (`lib/mpm.ts`)

1. **Validation** : identifiants dupliqués, prédécesseurs inexistants ou
   auto-référencés.
2. **Tri topologique** (algorithme de Kahn) — permet aussi de détecter un
   éventuel circuit (le calcul est alors refusé avec un message explicite).
3. **Calcul avant** : `ES(tâche) = max(EF(prédécesseurs))`, ou `0` si aucun
   prédécesseur ; `EF = ES + durée`.
4. **Durée du projet** : `max(EF)` sur l'ensemble des tâches.
5. **Calcul arrière** : `LF(tâche) = min(LS(successeurs))`, ou la durée du
   projet si aucun successeur ; `LS = LF - durée`.
6. **Marges** :
   - marge totale `MT = LS - ES`
   - marge libre `ML = min(ES(successeurs)) - EF`, ou `MT` si aucun successeur
   - une tâche est **critique** si `MT = 0`.
7. **Chemin(s) critique(s)** : parcours en profondeur depuis chaque tâche
   critique sans prédécesseur, en ne suivant que les liaisons critiques
   (où la tâche suivante critique démarre exactement à la fin de la
   précédente).

Par simplification, le réseau ne fait pas appel à des tâches fictives
« Début » / « Fin » de durée nulle : les dates apparaissent directement sur
chaque tâche source ou puits.

### Suppression des redondances (`lib/redundancy.ts`)

Conformément à la convention MPM, le graphe affiché ne doit représenter que
les antériorités **immédiates**. Si une tâche C déclare comme prédécesseurs
A et B, et que A précède déjà B (chaîne A → B → C), alors la flèche directe
A → C n'apporte aucune contrainte supplémentaire : on a toujours
`début(C) ≥ fin(B) ≥ fin(A)`, quelles que soient les durées (puisqu'elles
sont toutes ≥ 0). Cette flèche est donc *redondante* et peut être masquée à la demande (case à cocher,
décochée par défaut). Cette suppression, quand activée, est purement
visuelle : le calcul des dates utilise toujours l'intégralité des
antériorités saisies par l'utilisateur, et le résultat numérique est
rigoureusement identique avec ou sans la flèche redondante affichée.

## Aller plus loin

Pistes d'évolution possibles, non incluses pour rester focalisé :
- import/export CSV ou JSON du planning,
- dates calendaires réelles (jours ouvrés, week-ends, jours fériés),
- export du graphe en image (PNG/SVG) ou en PDF,
- gestion de plusieurs projets / sauvegarde locale.
