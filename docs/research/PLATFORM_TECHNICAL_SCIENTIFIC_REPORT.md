# Human Anatomy 3D · Rapport technique et scientifique

30 novembre 2026 · État de la plateforme locale et proposition de couplage GPT

## Ce que la plateforme permet aujourd’hui

Anatomia réunit un **atlas 3D de référence** et un **laboratoire de simulation**. L’atlas sert à localiser, isoler et inspecter des structures. Le laboratoire calcule la réponse de deux populations neuronales théoriques à une stimulation. Un GPT pourrait compléter ces deux outils en traduisant une question en recherche anatomique ou en protocole de calcul, puis en expliquant les résultats avec leurs sources.

Le premier usage que je recommande est un **assistant de neuroanatomie et de simulation sourcé** pour l’enseignement et la recherche exploratoire. La plateforme possède déjà les identifiants anatomiques, les scènes, le solveur et les exports nécessaires à un pilote vérifiable. L’aide à une décision pour un patient constitue un projet clinique distinct, à définir avec un établissement, des responsables médicaux et des critères de validation propres à l’usage.

## 1. L’atlas et le moteur 3D

| Écran | Fonctionnement actuel | Portée des données |
|---|---|---|
| Atlas corporel `/` | Rotation, zoom, sélection sur le corps ou dans la liste, transparence, isolement, détachement, restauration et annotation qui suit la caméra | Enveloppe externe, cœur, encéphale, estomac, reins et vessie. Le GLB de base contient 88 maillages. Le cerveau en ajoute 59 dans le même repère. |
| Inspection des organes | Fiches, vue détaillée, sélection de pièces et retour au corps. Le cœur possède aussi un parcours guidé et un quiz. | Le cœur détaillé réutilise 83 maillages. Les vues de l’estomac, des reins et de la vessie réutilisent un fichier de 20 maillages, dont des structures voisines. |
| Laboratoire `/cerveau` | Rotation, isolement, sélection de structures internes, annotation, réglage de la stimulation et comparaison avec un témoin | L’atlas cérébral propose 19 concepts FMA et 59 maillages sélectionnables. Le solveur fournit ses propres données, indépendamment de la pièce choisie en 3D. |

Un identifiant **FMA** désigne un concept anatomique. Un identifiant **FJ** désigne un élément de géométrie de BodyParts3D. Par exemple, le concept de l’encéphale `FMA50801` regroupe 59 FJ. Un même FJ peut appartenir à plusieurs regroupements de la table source. Un lien utilisable par un GPT doit donc associer le concept aux pièces concernées, à la version de l’asset et à la source du libellé. Cette distinction permet de garder un lien anatomique stable quand un fichier 3D change. [Terminologie neuroanatomique FIPAT](https://ifaa.unifr.ch/Public/TNAEntryPage/auto/part/FR/TAH5257%20P2%20FR.htm) · [Manifeste cérébral](../../public/assets/anatomy/bodyparts3d-brain.manifest.json).

La géométrie provient de **BodyParts3D 4.0 PART-OF**, un atlas de référence d’adulte masculin. L’application assemble un sous-ensemble de ces données. La couverture des autres systèmes et des variantes anatomiques reste à étudier. Les manifestes conservent les sources, les associations d’identifiants et les empreintes des fichiers. Les conversions, matériaux et couleurs de présentation sont documentés. Le fournisseur publie les données sous **CC BY 4.0** avec attribution. [Description BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html) · [Licence de la source](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [Notice sur les mentions anciennes dans les fichiers](https://dbarchive.biosciencedbc.jp/update_histories/180) · [Attribution et dérivés du projet](../../public/assets/anatomy/LICENSE.md).

### Organisation technique

| Couche | Rôle et mise en œuvre |
|---|---|
| Application | Next.js 16.4.6, React 19.3.1, TypeScript 5.9.3 et Node 22. L’interface de l’atlas et une partie des fiches sont disponibles en français, anglais et allemand. Le parcours cœur et le quiz restent en français. |
| Rendu WebGL | Three.js, React Three Fiber et Drei chargent les GLB. Les limites de caméra suivent les dimensions de l’organe. Les annotations projettent un point du maillage dans l’espace écran. |
| Données anatomiques | Des fichiers GLB et JSON locaux alimentent la scène. Les scripts épinglent les archives source et permettent de contrôler la conversion. |
| Calcul scientifique | `simulation.ts` accepte un protocole, vérifie ses paramètres et calcule les séries dans le navigateur. Le code de calcul peut aussi être exécuté sous Node. |
| Interface de données | L’état de sélection reste dans l’application. Les exports CSV et JSON enregistrent des calculs locaux. Une API GPT et un service de stockage patient relèvent du développement proposé. |

Les éléments du corps et de l’encéphale représentent **28,94 Mo de fichiers GLB bruts** sur la route corporelle. Ce poids décrit la somme des fichiers. Le temps réseau et la mémoire du rendu dépendent du cache, du navigateur et du matériel. Le chargement cérébral est indépendant. En cas d’échec, l’enveloppe et les autres organes restent utilisables. Les mesures sur appareils physiques et les budgets de rendu restent à établir. [Architecture et code de l’atlas](../../src/features/technical-demo/BodyScene.tsx) · [Protocole de mesure proposé](../performance/M1_BUDGETS.md).

## 2. La simulation et le niveau de preuve

### Ce que calcule le laboratoire cérébral

Le modèle de **Wilson–Cowan** décrit les interactions entre une population excitatrice (E) et une population inhibitrice (I) par deux équations différentielles couplées. Les entrées (P(t)) et (Q(t)) représentent les impulsions et les entrées de fond du protocole. Les activités et amplitudes sont sans unité. Le temps est exprimé en millisecondes. Les poids, pentes et seuils du préréglage s’appuient sur le modèle publié. Les constantes de temps et les stimuli du laboratoire définissent des exemples de calcul. [Wilson et Cowan, *Biophysical Journal*, 1972](https://pmc.ncbi.nlm.nih.gov/articles/PMC1484078/) · [Équations et paramètres de la plateforme](BRAIN_SIMULATION.md).

Pour chaque essai, le solveur **RK4** calcule l’évolution des deux populations sur toute la fenêtre temporelle. Le témoin conserve les mêmes conditions initiales, poids et entrées de fond, avec l’amplitude des impulsions à zéro. Un second calcul au demi-pas donne un écart numérique maximal sur les mêmes instants. Le JSON versionne le protocole et le CSV conserve les séries complètes. Un petit écart à demi-pas renseigne sur ce calcul. La concordance avec une mesure biologique exigerait un protocole de validation distinct. [Code du solveur](../../src/features/brain-lab/simulation.ts) · [Tests numériques](../../src/features/brain-lab/simulation.test.ts).

Les résultats suivants ont été recalculés pour ce rapport sous Node 22 avec les préréglages du dépôt. Chaque essai contient 2 001 instants sur 1 000 ms, par pas de 0,5 ms. Le témoin est nul pour ces trois exemples.

| Protocole | Pic de E | Pic de I | E à 1 000 ms | Lecture du résultat |
|---|---:|---:|---:|---|
| Impulsion unique sur E | 0,47259 | 0,24848 | 0,43975 | Activité élevée qui persiste sur la fenêtre calculée après la fin de l’impulsion |
| Trois impulsions plus faibles sur E | 0,05392 | 0,01053 | ≈ 0 | Pics transitoires avec retour vers l’état initial |
| Impulsion sur E et I | 0,03917 | 0,05064 | ≈ 0 | Le pic de I dépasse celui de E avec ces paramètres |

Les préréglages changent plusieurs paramètres à la fois. Pour isoler l’effet de l’amplitude, partir du préréglage **Impulsion sur E**, puis calculer deux essais avec une amplitude de **0,35** et de **0,40**. Le début à 160 ms, la largeur de 110 ms et tous les autres paramètres sont identiques. Dans les calculs effectués pour ce rapport, E revient près de zéro à 1 000 ms avec une amplitude de 0,35 et vaut 0,43975 avec une amplitude de 0,40. Le résultat de fin d’essai reste identique à la précision affichée avec un pas de 0,25 ms. Cette observation pose une question de recherche sur le changement de régime dans le modèle.

Les courbes sont des sorties de modèle. Leur relation avec une région précise, un EEG, une pathologie ou une réponse thérapeutique reste à établir par des données et des hypothèses explicites. [Procédure de reproduction du calcul](BRAIN_SIMULATION.md#reproduire-un-calcul).

### Ce que montre le cœur

La lecture cardiaque anime l’échelle de l’ensemble du cœur. Le flux visible est une illustration graphique. Ces éléments servent à expliquer une idée de mouvement. Une étude quantitative du cycle cardiaque demanderait un modèle de déformation, des conditions d’entrée physiques et des mesures indépendantes pour comparer le mouvement des parois, les volumes, les pressions ou le débit selon la question posée. [Animation du cœur](../../src/features/technical-demo/HeartScene.tsx) · [Cadre d’évaluation de la crédibilité des simulations, FDA](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/assessing-credibility-computational-modeling-and-simulation-medical-device-submissions).

## 3. Intégrer un GPT

### Intégration dans Anatomia

Une petite route serveur Next.js, par exemple `POST /api/atlas-assistant`, pourrait appeler la **Responses API** d’OpenAI. Elle transmettrait la question, la langue et l’identifiant sélectionné. La clé resterait dans une variable d’environnement sur le serveur. Le modèle disposerait d’un ensemble limité de fonctions avec paramètres structurés. Le serveur exécuterait chaque fonction après validation et l’application afficherait les résultats, les sources et les actions disponibles. Le navigateur conserverait l’exécution du solveur existant. [Démarrage de l’API OpenAI](https://developers.openai.com/api/docs/quickstart) · [Appels de fonctions et schémas stricts](https://developers.openai.com/api/docs/guides/function-calling#strict-mode).

```mermaid
flowchart LR
  U["Question et sélection dans Anatomia"] --> S["Route serveur"]
  S <--> G["GPT via Responses API"]
  S <--> R["Catalogue FMA et sources relues"]
  S --> V["Réponse sourcée et actions proposées"]
  V --> A["Sélection dans l’atlas 3D"]
  V --> P["Protocole à vérifier"]
  P --> C["Solveur Wilson–Cowan dans le navigateur"]
  C --> X["Graphique et exports"]
```

| Fonction proposée | Réponse attendue | Contrôle d’application |
|---|---|---|
| `find_structures` | Concepts autorisés et noms FR, EN, DE pour une question | Recherche dans le catalogue versionné et traitement des noms ambigus |
| `get_structure` | Fiche, identifiant FMA, maillages associés, provenance et statut de revue | Correspondance exacte dans un manifeste. L’utilisateur peut ouvrir la structure depuis la fiche. |
| `search_reviewed_references` | Extraits associés à une référence, une version et une section | Les références rendues proviennent du corpus autorisé. Chaque citation doit soutenir la phrase à laquelle elle est associée. |
| `prepare_protocol` | Proposition de paramètres à partir d’un préréglage et d’une demande | `validateProtocol` vérifie types, plages et cohérence temporelle. L’utilisateur examine les hypothèses puis lance le solveur. |

Un premier parcours serait « Montre-moi l’hippocampe gauche et aide-moi à comparer deux amplitudes ». La réponse proposerait d’ouvrir `FMA72714` et de préparer deux protocoles différant par la seule amplitude. L’interface expliquerait que la sélection localise l’hippocampe dans l’atlas et que le calcul explore deux populations génériques. Les nombres du compte rendu proviendraient des sorties du solveur. Les noms de fonctions et le parcours ci-dessus décrivent l’interface proposée.

Le mode strict aide à obtenir des arguments conformes au schéma. L’application doit encore contrôler les identifiants, les permissions et les plages numériques. Le serveur recherche les passages dans les sources relues avant de les transmettre au GPT, qui peut ainsi les citer dans sa réponse. Pour reconstituer une expérience, on peut conserver la version du modèle GPT, les versions du catalogue et du solveur, le protocole JSON et les identifiants des références. Le coût et la latence par tâche permettent d’évaluer la faisabilité du pilote. Pour approfondir l’implémentation, le plugin OpenAI Developers donne accès aux guides d’API. [Documentation des appels de fonctions](https://developers.openai.com/api/docs/guides/function-calling).

### GPT personnalisé dans ChatGPT

Un **GPT personnalisé** constitue une autre surface pour tester le même catalogue. Ses Actions peuvent appeler une API décrite par un schéma OpenAPI avec une authentification configurée. Cette voie exige un service joignable par ChatGPT. L’intégration directe à Anatomia convient mieux au guidage dans la scène et à la simulation locale, car elle dispose de l’état du visualiseur. Le GPT personnalisé convient à un pilote de consultation du catalogue depuis ChatGPT. [Configuration des Actions de GPT](https://help.openai.com/en/articles/9442513-configuring-actions-in-gpts).

### Données de santé et décision clinique

Pour le pilote, les données se limiteraient à l’anatomie publique, aux protocoles simulés et aux questions génériques de formation. Le serveur filtrerait les entrées, limiterait les fonctions disponibles et enregistrerait des métriques techniques sans contenu médical identifiable. Une demande de diagnostic ou de traitement individuel serait orientée vers un professionnel qualifié. Les règles OpenAI exigent une participation professionnelle appropriée pour offrir du conseil personnalisé qui requiert une licence. [Règles d’utilisation OpenAI](https://openai.com/policies/usage-policies/).

Le paramètre `store: false` permet de demander une exécution sans conservation de la réponse comme état applicatif. Les journaux de surveillance relèvent de contrôles distincts et sont normalement conservés jusqu’à 30 jours, sous réserve des exceptions décrites par le fournisseur. Les options de rétention et les fonctions éligibles dépendent du projet, de sa configuration et des accords applicables. [Contrôles de données de l’API](https://developers.openai.com/api/docs/guides/your-data#data-controls-for-the-openai-api).

Pour un usage dans l’Union européenne avec des données de santé, l’établissement devrait documenter la base légale, la condition de traitement des données sensibles, les accès, la rétention et les sous-traitants. Une analyse d’impact est requise lorsqu’un traitement est susceptible d’engendrer un risque élevé. Si la finalité revendiquée évolue vers une aide au diagnostic ou au traitement, il faut faire évaluer la qualification du logiciel et les règles de classification applicables, notamment la règle 11 du MDR. [RGPD, articles 6, 9 et 35](https://eur-lex.europa.eu/eli/reg/2016/679/) · [Guide MDCG sur les logiciels de dispositifs médicaux](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf).

## 4. Voies de recherche

| Voie | Première question testable | Preuves à recueillir |
|---|---|---|
| **Neuroanatomie assistée par GPT** | Une réponse sourcée liée à une scène améliore-t-elle la localisation et la compréhension par rapport à l’atlas seul ? | Exercice comparatif FR, EN et DE. Exactitude des identifiants, réussite et durée des tâches, erreurs de côté et qualité des citations. |
| **Laboratoire de dynamique neuronale** | Dans quelles plages de paramètres la réponse du modèle reste-t-elle transitoire, persistante ou oscillante ? | Balayage de paramètres et de conditions initiales. Réplication avec un second solveur. Estimation de la sensibilité et des régimes robustes. |
| **Réseau cérébral multirégional** | Des connexions explicites entre régions améliorent-elles la correspondance entre un modèle et des signaux de référence ? | Atlas fonctionnel, matrice de connectivité et repère commun avec les maillages. Validation sur des signaux distincts des données d’ajustement, avec incertitude sur le recalage. |
| **Physiologie cardiovasculaire** | Un modèle simplifié reproduit-il une relation pression-débit observée sous des conditions de référence ? | Grandeurs dimensionnées, paramètres et conditions aux limites, comparaison à des références indépendantes. Décision séparée sur la déformation des tissus. |
| **Aide documentaire clinique supervisée** | Des extraits de recommandations versionnées aident-ils un professionnel à retrouver plus vite le passage pertinent lors d’une tâche simulée ? | Corpus autorisé, cas standardisés, citations contrôlées par des professionnels, mesure des erreurs critiques et observation des usages avant toute étude clinique. |

Pour la voie multirégionale, **The Virtual Brain** donne un exemple publié de simulation où la connectivité structurelle relie les modèles de populations régionales. **BIDS** fournit une convention pour structurer et décrire les jeux de neuro-imagerie. Leur adoption demanderait un choix de données, une revue des conditions d’utilisation et une correspondance contrôlée entre les régions simulées et la scène anatomique. Une étude de recherche sur l’épilepsie pourrait ensuite formuler une question sur la propagation des signaux avec des mesures autorisées et une équipe partenaire. Une étude publiée de patient épileptique virtuel illustre le type de données et de validation qu’un tel projet exige. [The Virtual Brain, Sanz Leon et al.](https://www.frontiersin.org/journals/neuroinformatics/articles/10.3389/fninf.2013.00010/full) · [BIDS, Gorgolewski et al.](https://doi.org/10.1038/sdata.2016.44) · [Étude de modélisation de l’épilepsie](https://pubmed.ncbi.nlm.nih.gov/35604575/).

## 5. Évaluer le premier couplage

1. **Fixer le cas d’usage avec un anatomiste et un enseignant.** Choisir deux tâches, localiser une structure et préparer une comparaison de stimulation. Faire relire un corpus restreint. Tracer le concept, la version de la géométrie, le libellé par langue, la source et le statut de revue.
2. **Comparer des conditions sur le même jeu de tâches.** Tester l’atlas seul, un GPT avec les mêmes fiches en texte et le GPT relié aux outils de l’atlas. Garder des questions inédites pour l’évaluation. Inclure des synonymes, des ambiguïtés droite-gauche, des références absentes et des demandes hors périmètre.
3. **Vérifier séparément les résultats.** L’anatomiste juge les localisations et les sources. Le banc de test compare les CSV obtenus à ceux du solveur pour les protocoles attendus. Les utilisateurs évaluent la compréhension, le temps et la clarté. Consigner les erreurs critiques même si la moyenne est bonne.
4. **Décider de la suite sur des preuves.** Définir les seuils avant le test, par exemple un objectif d’exactitude FMA et l’absence d’erreur critique observée. Publier le nombre d’essais, les échecs et les limites du jeu. Avant une étude clinique, préciser population, comparateur, critère principal, responsabilités et surveillance. DECIDE-AI concerne l’évaluation clinique précoce des aides à la décision. TRIPOD+AI s’applique au compte rendu des études de modèles de prédiction clinique. [DECIDE-AI](https://www.nature.com/articles/s41591-022-01772-9) · [TRIPOD+AI](https://www.bmj.com/content/385/bmj-2023-078378).

## 6. État de validation et décisions ouvertes

| Contrôle | Constat |
|---|---|
| Tests et contrôles relancés le 30 novembre | 24 tests Vitest réussis sur 7 fichiers, `npm run typecheck` et `npm run lint` réussis. Reproduction exacte du GLB cérébral et de son manifeste via `node scripts/build-bodyparts3d-brain.mjs --check`. |
| Validation numérique locale | Cas analytique de populations découplées, limites d’impulsion, comparaison de pas, témoin et réimportation du protocole couverts par les tests. Les trois résultats du tableau proviennent du solveur du dépôt. |
| Navigateur | Les vérifications de la version locale ont observé le rendu Firefox et testé les interactions dans Chrome, dont le clic sur le cerveau, la reprise après erreur et le tiroir en format mobile émulé. |
| Gouvernance et validation externe | Le dossier conserve un verdict `NO-GO` pour M1. La revue anatomique signée, la confirmation des appareils et des budgets, l’approbation du plan de tests et la preuve d’un run CI distant restent à clôturer. Un pilote GPT requiert en plus un corpus relu et une décision sur son usage prévu. |

La photographie technique porte sur la branche locale `codex/m0-render-repair`, à partir du commit `f9c8aab` et de ses modifications locales. Une expérience de formation vérifiable peut s’appuyer sur ces composants. La priorité scientifique est de valider les correspondances anatomiques utilisées dans le pilote et de mesurer la valeur ajoutée du GPT sur des tâches définies. [Dossier d’autorisation](../governance/M1_AUTHORIZATION_STATUS.md) · [Expertises à désigner](../governance/EXTERNAL_EXPERTISE_DECISIONS.md) · [CI déclarée](../../.github/workflows/ci.yml).
