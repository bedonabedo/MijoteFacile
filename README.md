# MijoteFacile

**Vos ingrédients, nos idées de recettes.**

Plateforme en français pour trouver des idées de repas selon les ingrédients disponibles, le budget et le nombre de personnes.

## Étape 3C — Recherche de recettes

La page d'accueil responsive comprend une navigation, une illustration culinaire, un sélecteur d'ingrédients et des cartes de recettes. La recherche charge les 20 recettes locales depuis `recipes.json`, calcule la compatibilité selon la proportion d'ingrédients requis disponibles, puis classe les résultats du meilleur score au plus faible. Chaque résultat indique les ingrédients disponibles et manquants. Les noms sont comparés sans tenir compte des majuscules, accents et espaces superflus, avec prise en charge des formes singulier/pluriel simples.

## Structure du projet

- `index.html` : contenu de la page, navigation et formulaire de recherche.
- `css/style.css` : identité visuelle et adaptations téléphone, tablette et ordinateur.
- `js/app.js` : chargement local des recettes, calcul de compatibilité et affichage des résultats.
- `recipes.json` : base locale de 20 recettes avec ingrédients et étapes.
- `.gitignore` : fichiers locaux à ne pas versionner.

## Technologies et coûts

HTML, CSS et JavaScript natifs. Aucune dépendance, clé API ou service payant n'est requis. Les photos des cartes sont chargées depuis Unsplash et les polices depuis Google Fonts ; leur affichage nécessite une connexion Internet. L'illustration principale est intégrée à la page.

## Démarrer en local

Comme le navigateur protège le chargement du fichier JSON, lancer un petit serveur local depuis le dossier du projet, par exemple avec `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`. Aucun outil de compilation, dépendance ou service distant n'est nécessaire pour la recherche.

## État du projet

La recherche par ingrédients fonctionne sur les 20 recettes de démonstration. La gestion du budget et les favoris ne sont pas encore implémentés. Le site n'est pas publié.
