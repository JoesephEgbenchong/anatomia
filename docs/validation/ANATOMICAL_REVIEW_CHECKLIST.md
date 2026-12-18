# Checklist de revue anatomique

Statut : proposition à valider par un anatomiste qualifié. Cette checklist n'est pas une approbation.

## Enregistrement de la revue

- Asset ID, version, SHA-256 et date :
- Source et identifiants FMA :
- Réviseur, qualification et affiliation :
- Périmètre déclaré : atlas général / cœur / coupe / autre :
- Logiciel, caméra, clipping et paramètres utilisés :
- Verdict : accepté / accepté avec réserves / rejeté :
- Date, signature ou trace d'approbation :

## Cohérence générale du corps M1

- [ ] Orientation anatomique, axes et latéralité vérifiés.
- [ ] Position relative des systèmes et principaux organes vérifiée.
- [ ] Aucune structure gauche/droite inversée ou dupliquée.
- [ ] Échelle, unités et proportions documentées.
- [ ] Structures absentes et simplifications recensées sans ambiguïté.
- [ ] Noms anglais et identifiants FMA concordent avec la source.
- [ ] Terme latin contrôlé contre la référence terminologique retenue.
- [ ] Les couleurs sont identifiées comme convention pédagogique, pas comme propriété anatomique.
- [ ] Les meshes visibles ne contiennent pas d'artefacts majeurs, trous inattendus ou intersections
      compromettant l'apprentissage.

## Cœur M0 — inspection exigée avant promesse M2

- [ ] Quatre cavités identifiables et correctement situées.
- [ ] Parois atriales, ventriculaires et septa évalués en vue externe et en clipping.
- [ ] Valves mitrale, tricuspide, aortique et pulmonaire identifiables ; feuillets/cusps recensés.
- [ ] Muscles papillaires évalués ; chordages absents ou présents explicitement documentés.
- [ ] Origine et trajet des gros vaisseaux évalués.
- [ ] Artères coronaires et veines cardiaques évaluées.
- [ ] Chevauchements entre volumes de cavité et parois documentés.
- [ ] Fermeture, normales, surfaces non-manifold et comportement de coupe testés par mesh.
- [ ] Liste des éléments absents, incorrects, trop simplifiés ou insuffisants jointe au rapport.
- [ ] Aptitude à une coupe statique décidée séparément de l'aptitude à l'animation.

## Classification des constats

- **Bloquant** : induit une compréhension anatomique erronée ou empêche l'interaction principale.
- **Majeur** : structure importante absente/ambiguë ou défaut visible dans un scénario fréquent.
- **Mineur** : défaut local sans incidence sur l'objectif pédagogique déclaré.
- **Information** : limite connue à afficher, sans correction immédiate exigée.

Un seul constat bloquant interdit l'asset pour le scénario concerné. Les constats majeurs nécessitent
une décision explicite de correction, d'exclusion ou de signalement avant acceptation.

