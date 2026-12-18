# Plan de tests automatisés M1

Statut : **PENDING APPROVAL**. Aucun test futur décrit ici n'est marqué exécuté.

## Couverture requise

| Domaine | Unitaire | Composant | Navigateur |
|---|---|---|---|
| Chargement/annulation/reprise | états et erreurs | UI accessible | panne réseau, GLB invalide, reprise |
| Sélection future | mapping, hit-test, clear | panneau/état sélectionné | pointeur, tactile, clavier, fond |
| Navigation 3D | limites et math caméra | commandes accessibles | orbite, zoom, recentrage |
| Changements caméra | snapshots/interruption | reduced motion | cadrage structure, interruption, restauration |
| GPU/disposal | références partagées | démontage/remontage | cycles et perte de contexte |
| Provenance | manifest/licence/hash | attribution visible | chaque asset chargé |
| Régressions visuelles | sans objet | états déterministes | snapshots desktop/mobile |
| Performance | agrégateurs | instrumentation | LOAD-01, ORBIT-01, INTERACT-01 |

## Tests unitaires — Vitest

- validation manifest, licence autorisée et intégrité ;
- résolution `structureId ↔ nodeName`, orphelins, doublons et node non mappé ;
- machine d'états, résultats tardifs ignorés, annulation et reprise ;
- erreurs typées, `recoverable` et absence de données sensibles dans `message` ;
- picking déterministe ; sélection/clear sans référence Three.js dans l'UI ;
- cadrage, limites de zoom, snapshot/restore et interruption de transition ;
- stabilité des IDs et sérialisation du mapping ;
- `dispose()` idempotent, ressources partagées et compteurs à zéro.

## Tests composant

- progression déterminée/indéterminée annoncée de façon accessible ;
- erreurs récupérables avec reprise et erreurs fatales sans faux fallback anatomique ;
- état sélectionné, désélection et focus clavier ;
- commandes caméra et `prefers-reduced-motion` ;
- attribution/provenance accessibles ;
- démontage du canvas sans listener, observer ou timer résiduel ;
- panneaux de secours utilisables sans WebGL.

## Tests navigateur — Playwright

Matrice proposée : Chromium, Firefox, WebKit bureau et viewport mobile WebKit. Les appareils réels sont
suivis séparément dans l'inventaire QA.

1. Charger le GLB réel et confirmer SHA attendu, frame non vide et console sans erreur.
2. Sélectionner une structure connue par pointeur, clavier et tactile simulé ; vérifier `structureId`,
   style, panneau et `clear` sur le fond.
3. Rejouer orbite/zoom/recentrage et comparer les matrices caméra avant/après avec tolérance numérique.
4. Cadrer une structure, interrompre la transition, restaurer un snapshot et tester reduced motion.
5. Intercepter 404, timeout, interruption, checksum incorrect et GLB invalide ; vérifier code, UI et
   reprise sans double scène.
6. Forcer si possible perte/restauration WebGL ; vérifier suspension des interactions et disposal.
7. Exécuter plusieurs montages/démontages et vérifier les compteurs de ressources.
8. Collecter les scénarios de performance sans déclarer les budgets approuvés.
9. Vérifier attribution/licence pour chaque asset effectivement chargé.

## Régressions visuelles

- Captures déterministes après chargement, sélection, erreur, cadrage et viewport mobile.
- Caméra, DPR, arrière-plan, éclairage, locale et animations figés ; tolérance par navigateur.
- Baselines versionnées avec commit et SHA d'asset, puis revues humainement.
- Une capture détecte une différence mais ne valide jamais l'exactitude anatomique.
- Toute mise à jour de baseline exige un motif ; aucune régénération automatique en CI.

## Données et critères

- Fixtures simplifiées autorisées uniquement comme tests explicitement techniques.
- Au moins un test d'intégration utilise le GLB anatomique réel.
- Combiner DOM, structureId, matrices, compteurs GPU, réseau et console ; jamais le screenshot seul.
- Tous les scénarios critiques réussissent sur la matrice approuvée.
- Aucun échec console, rejet de promesse ou context loss non géré.
- Provenance, mapping et tests actuels sont bloquants en CI.

