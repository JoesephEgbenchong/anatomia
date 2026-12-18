# Inventaire des appareils QA

Le CSV adjacent est la source structurée. Il ne contient actuellement aucun appareil confirmé ; sa
ligne modèle `PENDING` ne compte pas comme disponibilité.

## Règles

- `inventory_id` est stable et ne contient aucune donnée personnelle.
- `status=VERIFIED` exige inspection réelle et champs matériel, OS, navigateur, GPU/WebGL, propriétaire
  fonctionnel et date de vérification.
- Une version majeure OS/navigateur impose une nouvelle vérification.
- Les capacités WebGL sont relevées depuis le navigateur, sans supposition liée au modèle.
- Les appareils cloud sont identifiés dans `location` et `notes`.
- Numéros de série et identifiants publicitaires sont interdits.

Un profil de performance devient mesurable seulement lorsqu'un appareil `VERIFIED` lui est associé.
Produit/QA approuvent ensuite la matrice de support ; cette approbation est distincte de la vérification
technique de l'appareil.

