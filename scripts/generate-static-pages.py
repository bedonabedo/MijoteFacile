#!/usr/bin/env python3
"""Generate crawlable recipe pages and the sitemap from recipes.json."""

import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC_BASE_URL = "https://bedonabedo.github.io/MijoteFacile"


def escape(value):
    return html.escape(str(value), quote=True)


def quantity_text(ingredient):
    return f"{ingredient['quantity']} {ingredient['unit']} {ingredient['name']}"


def recipe_page(recipe):
    title = f"{recipe['name']} — recette facile | MijoteFacile"
    description = (
        f"Découvrez comment préparer {recipe['name']} : ingrédients, quantités "
        f"pour {recipe['servings']} personnes et étapes détaillées."
    )
    route = f"recettes/{recipe['id']}.html"
    ingredients = recipe["ingredients"]
    steps = recipe["steps"]
    json_ld = {
        "@context": "https://schema.org",
        "@type": "Recipe",
        "name": recipe["name"],
        "description": description,
        "author": {"@type": "Organization", "name": "MijoteFacile"},
        "recipeCategory": recipe["category"],
        "prepTime": f"PT{recipe['durationMinutes']}M",
        "totalTime": f"PT{recipe['durationMinutes']}M",
        "recipeYield": f"{recipe['servings']} portions",
        "recipeIngredient": [quantity_text(item) for item in ingredients],
        "recipeInstructions": [
            {"@type": "HowToStep", "text": instruction} for instruction in steps
        ],
    }
    structured_data = json.dumps(json_ld, ensure_ascii=False).replace("</", "<\\/")
    ingredient_items = "\n".join(
        "          <li "
        f'data-quantity="{escape(item["quantity"])}" '
        f'data-unit="{escape(item["unit"])}" '
        f'data-name="{escape(item["name"])}">{escape(quantity_text(item))}</li>'
        for item in ingredients
    )
    step_items = "\n".join(f"          <li>{escape(step)}</li>" for step in steps)
    estimated_cost = f"{recipe['estimatedCostFcfa']:,}".replace(",", " ")
    return f"""<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="{escape(description)}">
    <meta name="theme-color" content="#f7f8f2">
    <meta property="og:type" content="article">
    <meta property="og:title" content="{escape(title)}">
    <meta property="og:description" content="{escape(description)}">
    <link rel="canonical" href="{PUBLIC_BASE_URL}/{route}">
    <link rel="icon" type="image/svg+xml" href="../favicon.svg">
    <link rel="stylesheet" href="../css/style.css">
    <script type="application/ld+json">{structured_data}</script>
    <script src="../js/recipe-page.js" defer></script>
    <title>{escape(title)}</title>
  </head>
  <body data-recipe-id="{escape(recipe['id'])}">
    <header class="site-header">
      <a class="brand" href="../index.html" aria-label="MijoteFacile, accueil">
        <span class="brand-mark" aria-hidden="true">m</span>
        <span>Mijote<span class="brand-accent">Facile</span></span>
      </a>
      <nav class="main-nav" aria-label="Navigation principale">
        <a class="nav-link" href="../index.html">Accueil</a>
        <a class="nav-link" href="../index.html#recherche">Trouver une recette</a>
        <a class="nav-link" href="../favoris.html">Mes favoris</a>
      </nav>
    </header>
    <main class="recipe-page">
      <article class="recipe-article">
        <p class="eyebrow">{escape(recipe['category'])} · {recipe['durationMinutes']} min</p>
        <div class="recipe-title-row">
          <h1>{escape(recipe['name'])}</h1>
          <button class="favorite-toggle" type="button" data-favorite-toggle="{escape(recipe['id'])}"
            aria-pressed="false" aria-label="Ajouter {escape(recipe['name'])} aux favoris">♡</button>
        </div>
        <p class="visually-hidden" id="recipe-favorite-status" role="status" aria-live="polite"></p>
        <p class="recipe-page-intro">Une recette pour {recipe['servings']} personnes, à préparer en environ {recipe['durationMinutes']} minutes.</p>
        <p class="recipe-page-portions"><label for="recipe-servings">Nombre de personnes</label> <input id="recipe-servings" type="number" min="1" value="{recipe['servings']}" inputmode="numeric"></p>
        <p class="estimated-cost recipe-page-cost">Coût total estimatif : <strong id="recipe-cost" data-base-cost="{recipe['estimatedCostFcfa']}" data-base-servings="{recipe['servings']}">{estimated_cost} FCFA</strong></p>
        <p class="budget-note">Estimation indicative non vérifiée. Le coût réel varie selon les marchés et les saisons.</p>
        <section aria-labelledby="ingredients-title">
          <h2 id="ingredients-title">Ingrédients</h2>
          <ul class="recipe-page-list">
{ingredient_items}
          </ul>
        </section>
        <section aria-labelledby="steps-title">
          <h2 id="steps-title">Préparation</h2>
          <ol class="recipe-page-list">
{step_items}
          </ol>
        </section>
        <aside class="ad-placement" aria-label="Emplacement réservé à une publicité future">
          <span>Espace publicitaire réservé — aucune publicité active</span>
        </aside>
        <p class="recipe-back-link"><a href="../index.html#recherche">Rechercher une autre recette</a></p>
      </article>
    </main>
    <footer class="site-footer">
      <div class="footer-main">
        <a class="brand footer-brand" href="../index.html"><span class="brand-mark" aria-hidden="true">m</span><span>Mijote<span class="brand-accent">Facile</span></span></a>
        <a class="footer-top" href="../a-propos.html">À propos</a>
        <a class="footer-top" href="../contact.html">Contact</a>
        <a class="footer-top" href="../confidentialite.html">Confidentialité</a>
        <a class="footer-top" href="../conditions.html">Conditions</a>
      </div>
      <div class="footer-bottom"><span>© MijoteFacile</span><span>Vos ingrédients, nos idées de recettes.</span></div>
    </footer>
  </body>
</html>
"""


def recipe_index_page(recipes):
    description = "Parcourez les 100 recettes de MijoteFacile, africaines, congolaises et internationales."
    links = "\n".join(
        "        <li>"
        f'<a href="recettes/{escape(recipe["id"])}.html">'
        f"<strong>{escape(recipe['name'])}</strong>"
        f"<span>{escape(recipe['category'])} · {recipe['durationMinutes']} min</span>"
        "</a></li>"
        for recipe in recipes
    )
    item_list = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": "Recettes MijoteFacile",
        "numberOfItems": len(recipes),
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": index,
                "url": f"{PUBLIC_BASE_URL}/recettes/{recipe['id']}.html",
                "name": recipe["name"],
            }
            for index, recipe in enumerate(recipes, 1)
        ],
    }
    structured_data = json.dumps(item_list, ensure_ascii=False).replace("</", "<\\/")
    return f"""<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="{escape(description)}">
    <link rel="canonical" href="{PUBLIC_BASE_URL}/recettes.html">
    <link rel="icon" type="image/svg+xml" href="favicon.svg">
    <link rel="stylesheet" href="css/style.css">
    <script type="application/ld+json">{structured_data}</script>
    <title>Toutes les recettes — MijoteFacile</title>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">m</span><span>Mijote<span class="brand-accent">Facile</span></span></a>
      <nav class="main-nav" aria-label="Navigation principale">
        <a class="nav-link" href="index.html">Accueil</a>
        <a class="nav-link" href="index.html#recherche">Recherche</a>
        <a class="nav-link" href="favoris.html">Mes favoris</a>
      </nav>
    </header>
    <main class="content-page recipe-directory">
      <p class="eyebrow">Africaines, congolaises et du monde</p>
      <h1>Toutes les recettes</h1>
      <p>{escape(description)}</p>
      <ul class="recipe-directory-list">
{links}
      </ul>
    </main>
    <footer class="site-footer"><div class="footer-bottom"><span>© MijoteFacile</span><a href="a-propos.html">À propos</a><a href="contact.html">Contact</a></div></footer>
  </body>
</html>
"""


def main():
    recipes = json.loads((ROOT / "recipes.json").read_text(encoding="utf-8"))
    if len(recipes) != 100 or len({recipe["id"] for recipe in recipes}) != len(recipes):
        raise ValueError("La base doit contenir 100 recettes avec des identifiants uniques.")
    recipes_dir = ROOT / "recettes"
    recipes_dir.mkdir(exist_ok=True)
    for recipe in recipes:
        (recipes_dir / f"{recipe['id']}.html").write_text(
            recipe_page(recipe), encoding="utf-8"
        )

    (ROOT / "recettes.html").write_text(
        recipe_index_page(recipes), encoding="utf-8"
    )

    routes = [
        "index.html",
        "recettes.html",
        "a-propos.html",
        "contact.html",
        "confidentialite.html",
        "conditions.html",
        *[f"recettes/{recipe['id']}.html" for recipe in recipes],
    ]
    sitemap_items = "\n".join(
        f"  <url><loc>{PUBLIC_BASE_URL}/{route}</loc></url>" for route in routes
    )
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{sitemap_items}\n"
        "</urlset>\n",
        encoding="utf-8",
    )
    (ROOT / "robots.txt").write_text(
        "User-agent: *\n"
        "Allow: /\n"
        "Disallow: /favoris.html\n"
        f"Sitemap: {PUBLIC_BASE_URL}/sitemap.xml\n",
        encoding="utf-8",
    )
    print(f"Généré : {len(recipes)} pages de recettes, sitemap.xml et robots.txt.")


if __name__ == "__main__":
    main()
