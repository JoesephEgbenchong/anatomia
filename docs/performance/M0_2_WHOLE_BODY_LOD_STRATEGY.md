# M0.2 — Stratégie LOD et performance du corps complet

Statut : **proposition à mesurer, budgets non approuvés**

## Principe

La source BodyParts3D disponible est déjà annoncée comme réduite à 99 %. Elle devient le niveau source
de référence, pas un « LOD haute définition ». Les niveaux supplémentaires doivent être dérivés par
élément ou groupes cohérents, avec contrôle de silhouette, limites anatomiques et mapping stable.

| Niveau | Usage prévu | Contenu | Chargement |
| --- | --- | --- | --- |
| LOD2 contexte | mobile initial / corps lointain | silhouette et grands systèmes validés | prioritaire |
| LOD1 navigation | corps entier nominal | structures sélectionnables autorisées | progressif |
| LOD0 source | inspection QA et éléments proches compatibles | géométrie 99 % fournisseur, non embellie | à la demande |
| Asset organe | inspection dédiée | cœur M0 ou autre dérivé versionné | à la demande, séparé |

Les numéros désignent ici la proximité fonctionnelle, pas une promesse de détail absolu.

## Pipeline proposé

1. Inventaire géométrique source par `FJ…`.
2. Regroupement de téléchargement par système et priorité visuelle, sans fusionner les identités.
3. Génération déterministe des dérivés ; conservation des frontières et structures fines critiques.
4. Compression glTF évaluée séparément : meshopt/Draco selon coût de décodage réel ; textures seulement
   si une source autorisée en fournit ou si des matériaux non anatomiques sont explicitement déclarés.
5. Manifest par bundle : SHA, concepts, nodes, triangles, bytes, bounds, outil/version et paramètres.
6. Chargement progressif avec remplacement atomique, hystérésis et libération GPU référencée.

## Garde-fous

- Aucune décimation uniforme sur valves, vaisseaux fins, nerfs ou surfaces de contact sans revue.
- Aucun LOD ne change la latéralité, ne fusionne deux concepts exposés ou ne crée un faux détail.
- Le picking utilise le mapping canonique, pas l'index de triangle persistant.
- Le remplacement ne doit ni faire disparaître un organe sélectionné ni provoquer de saut de pose.
- La tolérance de déviation géométrique sera fixée par catégorie après inspection, pas inventée ici.

## Mesures obligatoires avant choix

Sur chaque profil QA approuvé et pour chaque LOD : octets transférés/décodés, temps fetch/parse/upload,
premier frame utile, triangles, draw calls, FPS p5/médian, frame time p95, latence orbit/zoom, compteurs
GPU et stabilité sur cycles de chargement/disposal. Le protocole `M1_BUDGETS.md` reste la référence.

Les seuils actuels (asset initial 10–12 Mo, 500–750 k triangles, 150–250 draw calls) restent
**PENDING**. Ils servent à fabriquer des variantes d'essai, pas à déclarer une variante conforme.

## Critère de sélection

Choisir le plus petit ensemble qui respecte simultanément la lisibilité anatomique signée et les
budgets approuvés. Si aucun dérivé ne satisfait les deux, le problème reste bloqué : on ne sacrifie ni
la vérité anatomique ni la stabilité du viewer pour fermer artificiellement M1.
