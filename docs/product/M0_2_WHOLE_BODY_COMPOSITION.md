# M0.2 — Composition visuelle du futur explorateur corps complet

Statut : **spécification visuelle, pas une fonctionnalité ni une maquette interactive**

## Intention

Le corps entier est le repère spatial permanent et occupe le centre de gravité de l'écran. L'interface
doit évoquer une table d'exploration anatomique lumineuse, pas un tableau de bord. Les panneaux servent
le modèle et s'effacent ; aucune donnée non validée n'est affichée comme connaissance scientifique.

```text
┌ marque · Explorer · Apprendre                         FR · aide · paramètres ┐
│                                                                              │
│  systèmes/recherche       CORPS HUMAIN DOMINANT            contexte         │
│  ┌───────────────┐      ┌──────────────────────┐        ┌───────────────┐    │
│  │ vue d'ensemble│      │                      │        │ nom / latin   │    │
│  │ systèmes      │      │   corps plein pied   │        │ statut revue  │    │
│  │ couches       │      │   repère + ombre     │        │ provenance    │    │
│  │ favoris       │      │                      │        │ actions       │    │
│  └───────────────┘      └──────────────────────┘        └───────────────┘    │
│                         orbite · zoom · recentrer                             │
└──────────────────────────────────────────────────────────────────────────────┘
```

## Hiérarchie et comportement prévu

- Vue READY : corps complet cadré de la tête aux pieds, orientation anatomique documentée, respiration
  visuelle inexistante tant qu'aucun asset animé n'est approuvé.
- Desktop : au moins 80 % de la surface utile revient au viewer lorsque les panneaux sont repliés.
- Mobile : viewer prioritaire ; recherche et inspecteur deviennent des tiroirs, avec commandes tactiles
  de 44 px minimum et aucun recouvrement durable du corps.
- Les commandes permanentes se limitent à orbite, zoom, déplacement, recentrage et plein écran.
- Les futurs systèmes sont visibles comme architecture d'information, marqués « À venir » et inertes
  tant que M1 n'est pas ouvert.
- La provenance et le statut de revue restent accessibles sans occuper l'axe principal.

## Langage visuel préparatoire

- Fond blanc cassé vers bleu très pâle, lumière directionnelle douce et ombre de contact discrète.
- Accent bleu scientifique pour navigation ; turquoise réservé aux états de focus approuvés.
- Pas de code couleur anatomique avant palette documentée et revue.
- Typographie sans sérif sobre ; chiffres/mesures tabulaires uniquement dans les panneaux secondaires.
- Les transitions d'interface proposées durent 180–320 ms ; les transitions spatiales 350–600 ms,
  sont interrompables et deviennent instantanées avec `prefers-reduced-motion`.

## Cadres à produire après autorisation

Les futurs baselines visuels devront couvrir desktop large, desktop bas, tablette portrait et mobile.
Chaque image portera commit, asset SHA, caméra, viewport, DPR, navigateur et statut « concept » ou
« implémentation ». M0.2 ne produit volontairement pas de capture simulant une fonctionnalité réelle.
