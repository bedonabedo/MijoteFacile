# MijoteFacile

**Vos ingrédients, nos idées de recettes.**

Site en français pour trouver des idées de repas selon les ingrédients disponibles, le nombre de personnes et un budget indicatif.

## Fonctionnalités

- Recherche des recettes selon les ingrédients sélectionnés; résultats triés par compatibilité avec les ingrédients disponibles et manquants indiqués.
- Filtre facultatif par budget, avec coût ajusté au nombre de personnes.
- Ajustement des quantités et du coût estimatif selon les portions.
- 100 recettes locales, principalement congolaises et africaines, ainsi que des plats internationaux.
- Favoris enregistrés dans le stockage local du navigateur, sans compte.
- Pages statiques individuelles avec métadonnées et données structurées Schema.org `Recipe`; répertoire de recettes, sitemap et fichier robots.
- Pages À propos, Contact, Politique de confidentialité et Conditions d'utilisation.
- Emplacements prévus pour une éventuelle publicité, sans publicité active ni identifiant AdSense.

## Structure du projet

- `index.html`, `css/style.css`, `js/app.js` : accueil, styles, recherche, budget et favoris.
- `recipes.json` : base locale des 100 recettes.
- `favoris.html`, `js/favorites.js` : page des favoris.
- `recettes/` : pages individuelles générées pour chaque recette.
- `scripts/generate-static-pages.py` : régénère les pages, `recettes.html`, `sitemap.xml` et `robots.txt`.
- `a-propos.html`, `contact.html`, `confidentialite.html`, `conditions.html` : pages complémentaires.

Pour regénérer les pages statiques après modification de la base :

```sh
python3 scripts/generate-static-pages.py
```

## Démarrer en local

Le navigateur doit charger `recipes.json` via HTTP. Depuis ce dossier, lancez par exemple :

```sh
python3 -m http.server 8000
```

Puis ouvrez `http://localhost:8000`. Aucun outil de compilation, dépendance, clé API ou service payant n'est nécessaire.

## Données, confidentialité et publication

Les coûts de `recipes.json` sont des estimations indicatives non vérifiées et ne représentent pas des prix de marché confirmés. Ils sont ajustés proportionnellement au nombre de personnes; les prix réels varient selon le lieu et la saison.

Les favoris restent dans le stockage local de l'appareil et du navigateur utilisés. Les photos de la page d'accueil proviennent d'Unsplash et nécessitent une connexion Internet; les pages individuelles utilisent une illustration légère. Le domaine canonique et le sitemap sont configurés pour `https://bedonabedo.github.io/MijoteFacile`; adaptez-les si le site est hébergé ailleurs.

Le projet n'est pas publié. Aucune publicité ni intégration AdSense n'est active.
