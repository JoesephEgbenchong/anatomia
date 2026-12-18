# Contrats d'interface du viewer M1

Statut : **PENDING APPROVAL**. Ces contrats corrigent les ambiguïtés relevées pendant la finalisation
du dossier ; ils ne constituent pas une autorisation d'implémentation M1.

## Ambiguïtés résolues

- L'ancien état `idle/loading/ready/error` ne distinguait pas téléchargement, parsing, annulation et
  libération. La machine d'états ci-dessous les sépare.
- « Libération GPU » ne définissait ni propriétaire, ni idempotence, ni ressources partagées. Le
  `SceneHandle` devient propriétaire des ressources acquises et expose `dispose()` idempotent.
- Les erreurs n'avaient ni codes stables, ni caractère récupérable, ni cause. `ViewerError` les définit.
- La progression ne précisait pas son unité. Elle fournit des octets lorsque connus et reste
  `indeterminate` sinon ; elle n'invente jamais un pourcentage.
- Les courses entre deux chargements et les callbacks tardifs n'étaient pas traités. Un `requestId` et
  un `AbortSignal` rendent obsolète tout résultat antérieur.
- La sélection, le cadrage et la télémétrie ne précisaient pas leur résultat ni leur comportement avant
  `READY`. Les préconditions et retours sont désormais explicites.

## Types communs

```ts
type ViewerErrorCode =
  | "ASSET_NOT_FOUND" | "ASSET_NOT_AUTHORIZED" | "INTEGRITY_MISMATCH"
  | "NETWORK_ERROR" | "ABORTED" | "UNSUPPORTED_FORMAT" | "PARSE_ERROR"
  | "GPU_UNAVAILABLE" | "GPU_CONTEXT_LOST" | "MAPPING_MISMATCH"
  | "STRUCTURE_NOT_FOUND" | "INVALID_STATE" | "DISPOSED" | "UNKNOWN";

type ViewerError = {
  code: ViewerErrorCode;
  message: string;
  recoverable: boolean;
  cause?: unknown;
  assetId?: string;
  requestId?: string;
};

type LoadProgress = {
  phase: "fetch" | "verify" | "parse" | "upload_gpu";
  loadedBytes?: number;
  totalBytes?: number;
  indeterminate: boolean;
};
```

`message` est sûr pour affichage et ne contient ni secret ni chemin local. `cause` reste un diagnostic
local et n'est jamais transmis implicitement.

## Machine d'états

```text
IDLE → FETCHING → VERIFYING → PARSING → UPLOADING_GPU → READY
          ↘ ABORTING → IDLE
          ↘ ERROR_RECOVERABLE → FETCHING | IDLE
          ↘ ERROR_FATAL → DISPOSING
READY → CONTEXT_LOST → READY (restauration prouvée) | ERROR_FATAL
READY | ERROR_* | IDLE → DISPOSING → DISPOSED
```

- Une seule requête est active. Un nouveau `load()` annule l'ancienne avant de démarrer.
- `ABORTED` n'est pas présenté à l'utilisateur comme une panne.
- Toute commande nécessitant la scène renvoie `INVALID_STATE` hors de `READY`.
- `dispose()` peut être appelé dans tout état, plusieurs fois, et termine toujours dans `DISPOSED`.
- Aucune transition ne peut quitter `DISPOSED` ; une nouvelle instance est requise.

## AssetProvider

```ts
interface AssetProvider {
  resolve(assetId: string, signal: AbortSignal): Promise<Result<ResolvedAsset, ViewerError>>;
}
```

`ResolvedAsset` contient URL, version, SHA-256 attendu, taille attendue, licence, attribution, unités,
axes et version du mapping. Le provider refuse un asset sans politique de licence autorisée. Il ne
charge pas Three.js et ne modifie pas le manifest.

## SceneAdapter et propriété GPU

```ts
interface SceneAdapter {
  load(asset: ResolvedAsset, options: { signal: AbortSignal; onProgress(p: LoadProgress): void }):
    Promise<Result<SceneHandle, ViewerError>>;
}

interface SceneHandle {
  readonly assetId: string;
  readonly root: THREE.Object3D;
  readonly nodeNames: ReadonlySet<string>;
  dispose(): void;
}
```

Le handle possède les géométries, matériaux et textures créés spécifiquement pour l'asset. Les
ressources partagées utilisent un registre à comptage de références et ne sont détruites qu'à zéro.
`dispose()` est synchrone et idempotent : il détache la racine, retire listeners/observers, annule les
tâches, détruit les ressources possédées et render targets, puis invalide les références. Les caches
Drei/Three ont une politique explicite ; vider un cache global n'est jamais implicite.

La perte de contexte suspend les interactions. Une restauration n'est annoncée qu'après recréation des
ressources et un frame réussi ; sinon `GPU_CONTEXT_LOST` est fatal pour l'instance.

## AnatomyIndex

```ts
interface AnatomyIndex {
  structure(id: StructureId): Result<AnatomicalStructure, ViewerError>;
  bindings(id: StructureId, assetId: string): Result<readonly MeshBinding[], ViewerError>;
  structureForNode(assetId: string, nodeName: string): Result<StructureId, ViewerError>;
}
```

Il ne déduit jamais une relation de la géométrie. Un node non mappé renvoie `MAPPING_MISMATCH` et n'est
pas silencieusement sélectionnable.

## CameraController

Toutes les commandes retournent une `Promise<Result<CameraSnapshot, ViewerError>>`. Une nouvelle
commande interrompt la transition précédente. `frameStructure` échoue avec `STRUCTURE_NOT_FOUND` si
aucun binding visible n'existe. `restore(snapshot)` valide projection, clipping et limites. Avec
`prefers-reduced-motion`, les transitions sont instantanées, mais le résultat final reste identique.

Le cadrage repose sur la bounding box puis la bounding sphere de la racine visible et sur les deux
angles de champ effectifs (vertical et horizontal). Il tient compte de la taille CSS réelle du canvas,
du ratio, des zones réservées aux contrôles et d'une marge explicite. `fitVisibleRoot()` est relancé au
premier READY, lors d'un redimensionnement et sur commande utilisateur. Il ne modifie ni la géométrie
ni les transforms des structures. Un redimensionnement peut interrompre une transition caméra, mais
jamais une rotation/zoom manuel en dehors d'un besoin de remise dans le champ.

## InteractionController

Le contrôleur accepte pointeur, tactile, clavier ou API et émet `hover`, `select`, `clear`, `focus` avec
`structureId`, source d'entrée et horodatage monotone. La sélection est unique pour M1 sauf décision
ultérieure. Un clic sur le fond déclenche `clear`. Les événements sont ignorés pendant chargement,
disposal et perte de contexte. Aucun composant UI ne conserve une référence Three.js.

## TelemetrySink

`TelemetrySink.record(event)` est non bloquant et ne peut faire échouer le viewer. Par défaut,
l'implémentation est locale/en mémoire. Les événements contiennent version du scénario, commit, asset
SHA, profil QA et mesures techniques ; jamais d'identifiant personnel. Aucun envoi réseau sans décision
séparée de confidentialité.

## Résultats et invariants

- `Result<T, E>` est `{ ok: true; value: T } | { ok: false; error: E }`.
- Les erreurs sont visibles et récupérables lorsque `recoverable=true` ; aucun fallback géométrique
  n'est présenté comme anatomie.
- Provenance et attribution restent accessibles lorsque l'asset est affiché.
- Le moteur 3D n'importe ni contenus pédagogiques ni traductions.
- Chaque transition, erreur et appel de disposal est testable sans backend.

