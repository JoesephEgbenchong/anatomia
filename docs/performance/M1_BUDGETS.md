# Budgets et protocole de performance M1

Statut : **PENDING APPROVAL**. Les seuils sont des propositions, pas des résultats validés.

## Profils de référence proposés

| Profil | Appareil / navigateur | Connexion | Usage |
|---|---|---|---|
| Bas | Android 2022–2023, 4 Go RAM, Chrome courant, GPU milieu de gamme | 10 Mbit/s, RTT 100 ms | Seuil minimal proposé |
| Mobile cible | iPhone 13, Safari courant | 20 Mbit/s, RTT 50 ms | Mobile nominal proposé |
| Bureau cible | Portable 2022, 8 Go RAM, iGPU, Chrome/Firefox courant | 50 Mbit/s, RTT 20 ms | Bureau nominal proposé |
| Bureau haut | Apple Silicon ou GPU dédié, Safari/Chrome courant | 100 Mbit/s | Comparaison uniquement |

Les appareils réels sont enregistrés dans `docs/qa/DEVICE_INVENTORY.csv`. Une ligne sans propriétaire
ou date de vérification ne constitue pas un appareil disponible.

## Budgets proposés

| Mesure | Bas | Cible mobile/bureau | Source |
|---|---:|---:|---|
| JavaScript initial compressé | ≤ 350 Ko | ≤ 300 Ko | trace réseau production |
| Asset 3D initial transféré | ≤ 12 Mo | ≤ 10 Mo | Resource Timing |
| Premier rendu UI | ≤ 2,5 s | ≤ 1,5 s | marque Performance API |
| Modèle visible et interactif | ≤ 8 s | ≤ 5 s | `first_useful_frame` |
| FPS médian en orbite | ≥ 30 | ≥ 50 | rAF, p50 et p5 |
| Frame time p95 | ≤ 33,3 ms | ≤ 20 ms | rAF |
| Latence interaction p95 | ≤ 150 ms | ≤ 100 ms | Event Timing + frame suivant |
| Longue tâche maximale | ≤ 200 ms | ≤ 100 ms | Long Tasks API |
| Draw calls | ≤ 250 | ≤ 150 | `renderer.info.render.calls` |
| Triangles visibles initiaux | ≤ 750 k | ≤ 500 k | `renderer.info.render.triangles` |
| Mémoire | rapportée, sans crash/croissance persistante | rapportée | protocole ci-dessous |

## Conditions communes de mesure

1. Utiliser un build production créé depuis un commit propre avec `npm ci && npm run build`.
2. Servir le même artefact ; consigner commit, asset SHA, Node, navigateur, OS et renderer WebGL.
3. Fermer les applications lourdes et désactiver extensions/économie d'énergie ; consigner les limites.
4. Fixer viewport, DPR et orientation par scénario.
5. Utiliser un cache froid pour le chargement et chaud pour les interactions ; ne pas les mélanger.
6. Exécuter un échauffement non compté puis cinq répétitions. Rapporter médiane, p5/p95 et valeurs
   brutes ; tout outlier exclu exige un motif enregistré.
7. L'émulation réseau sert la répétabilité CI, mais un appareil réel est requis par profil supporté.

## Scénarios reproductibles

### LOAD-01 — chargement froid

- Nouveau contexte navigateur, cache et service workers vidés ; réseau appliqué avant navigation.
- Capturer `viewer_load_start`, `asset_fetch_end`, `asset_parse_end`, `asset_gpu_upload_end` et
  `first_useful_frame`.
- `first_useful_frame` exige asset vérifié, frame non vide, contrôles actifs et bounding box non vide.

### ORBIT-01 — FPS

- Attendre 2 s après `READY`.
- Rejouer une trajectoire horodatée de 10 s à 60 échantillons/s : azimut 360°, élévation et distance
  fixes.
- Capturer chaque delta `requestAnimationFrame` et rapporter FPS p5/médian, frame time p50/p95.

### INTERACT-01 — sélection et caméra

- Rejouer 30 sélections connues puis 10 cadrages, espacés de 500 ms.
- Mesurer de l'événement d'entrée au premier frame reflétant sélection/caméra.
- Rapporter p50/p95, erreurs, frames manquées et longues tâches.

### MEMORY-01 — stabilité

- Baseline après `READY`; GC contrôlé uniquement si l'outil le permet.
- Répéter 20 cycles charger → orbiter → sélectionner → disposer.
- Capturer `renderer.info.memory`, textures/géométries, heap JS si exposé et mémoire processus via
  l'outil navigateur. Ne jamais prétendre mesurer exactement la mémoire GPU sans API correspondante.
- Échec si les compteurs Three.js croissent après chaque disposal ou restent monotones sur les cinq
  derniers cycles. Les limites absolues dépendent du parc approuvé.

## Format de résultat

Chaque exécution produit un JSON immuable : version du schéma, scénario, commit, asset SHA, profil QA,
OS, navigateur, GPU/renderer, viewport/DPR, réseau, valeurs brutes, agrégats, erreurs et horodatage.
Le rapport devient un artefact CI/QA ; aucune télémétrie réseau n'est implicite.

Un dépassement bloque la clôture M1 ou exige une dérogation signée. Les budgets restent `PENDING`
jusqu'à approbation et ne passent `VERIFIED` qu'après mesure sur la matrice retenue.

