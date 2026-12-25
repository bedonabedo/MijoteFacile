# MijoteFacile

**Vos ingrédients, nos idées de recettes.**

Plateforme en français pour trouver des idées de repas selon les ingrédients disponibles, le budget et le nombre de personnes.

## Étape 3D — Portions et budget

La recherche charge les 20 recettes locales depuis `recipes.json`, calcule et classe leur compatibilité, puis affiche les ingrédients disponibles et manquants. Le nombre de personnes adapte les quantités dans le détail de chaque recette. Un budget maximum facultatif filtre les recettes selon leur coût total estimatif pour le nombre de personnes choisi.

Les champs `estimatedCostFcfa` de `recipes.json` sont des estimations indicatives non vérifiées, calculées pour le nombre de portions de base indiqué par la recette. Le coût affiché est ajusté proportionnellement au nombre de personnes. Les prix réels varient selon les marchés et les saisons; ces montants ne sont pas des prix vérifiés.

## Structure du projet

- `index.html` : contenu de la page, navigation et formulaire de recherche.
- `css/style.css` : identité visuelle et adaptations téléphone, tablette et ordinateur.
- `js/app.js` : chargement local des recettes, recherche, calcul des portions et filtre de budget.
- `recipes.json` : base locale de 20 recettes avec ingrédients, étapes et estimations de coût.
- `.gitignore` : fichiers locaux à ne pas versionner.

## Technologies et coûts

HTML, CSS et JavaScript natifs. Aucune dépendance, clé API ou service payant n'est requis. Les photos des cartes sont chargées depuis Unsplash et les polices depuis Google Fonts ; leur affichage nécessite une connexion Internet. L'illustration principale est intégrée à la page.

## Démarrer en local

Comme le navigateur protège le chargement du fichier JSON, lancer un petit serveur local depuis le dossier du projet, par exemple avec `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`. Aucun outil de compilation, dépendance ou service distant n'est nécessaire pour la recherche.

## État du projet

La recherche, l'ajustement des portions et le filtre de budget fonctionnent sur les 20 recettes. Les coûts sont indicatifs et non vérifiés. Les favoris ne sont pas encore implémentés. Le site n'est pas publié.
