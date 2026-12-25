const yearElement = document.querySelector("#current-year");
const searchForm = document.querySelector("#recipe-search");
const ingredientInput = document.querySelector("#ingredient-input");
const ingredientPicker = document.querySelector("#ingredient-picker");
const selectedIngredients = document.querySelector("#selected-ingredients");
const ingredientStatus = document.querySelector("#ingredient-status");
const recipeGrid = document.querySelector("#recipe-grid");
const recipeCount = document.querySelector("#recipe-count");
const popularTitle = document.querySelector("#popular-title");
const emptyState = document.querySelector("#empty-state");
const recipeDialog = document.querySelector("#recipe-dialog");
const initialRecipeCards = [...recipeGrid.children];
let recipes = [];

const popularRecipeDetails = {
  riz: {
    title: "Riz sauté aux légumes",
    servings: "Pour 4 personnes · 25 minutes · Facile",
    ingredients: ["300 g de riz cuit", "1 carotte", "1 oignon", "1 poivron", "2 cuillères d'huile", "Sel et poivre"],
    steps: ["Émincez l'oignon et coupez les légumes en petits dés.", "Faites revenir l'oignon et les légumes dans une poêle chaude avec l'huile.", "Ajoutez le riz cuit, mélangez et faites sauter quelques minutes. Assaisonnez avant de servir."]
  },
  pates: {
    title: "Pâtes à la tomate maison",
    servings: "Pour 4 personnes · 20 minutes · Facile",
    ingredients: ["400 g de pâtes", "4 tomates mûres", "1 oignon", "1 cuillère d'huile", "Sel, poivre et herbes"],
    steps: ["Faites cuire les pâtes dans une casserole d'eau salée.", "Faites revenir l'oignon émincé, puis ajoutez les tomates coupées en dés et les herbes.", "Laissez mijoter quelques minutes. Mélangez avec les pâtes égouttées et servez chaud."]
  },
  omelette: {
    title: "Omelette tomate & oignon",
    servings: "Pour 2 personnes · 15 minutes · Très facile",
    ingredients: ["4 œufs", "1 tomate", "1 petit oignon", "1 cuillère d'huile", "Sel et poivre"],
    steps: ["Battez les œufs avec le sel et le poivre.", "Faites revenir l'oignon et la tomate en petits morceaux dans une poêle huilée.", "Versez les œufs battus et faites cuire doucement jusqu'à la consistance souhaitée."]
  },
  salade: {
    title: "Salade croquante à l'avocat",
    servings: "Pour 2 personnes · 15 minutes · Facile",
    ingredients: ["1 avocat mûr", "2 tomates", "Quelques feuilles de salade", "1 petit oignon", "Jus de citron, huile, sel et poivre"],
    steps: ["Lavez les légumes. Coupez l'avocat et les tomates en morceaux.", "Émincez l'oignon et mélangez-le aux légumes dans un saladier.", "Assaisonnez avec le citron, un filet d'huile, du sel et du poivre."]
  }
};

function normalizeIngredient(value) {
  return value
    .trim()
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/\s+/g, " ");
}

function ingredientKeys(value) {
  const keys = new Set();
  const variants = [value, ...[...value.matchAll(/\(([^)]+)\)/g)].map((match) => match[1])];

  for (const variant of variants) {
    const normalized = normalizeIngredient(variant);
    if (!normalized) continue;

    keys.add(normalized);
    const singular = normalized.replace(/s$/, "");
    if (singular !== normalized) keys.add(singular);
  }

  return keys;
}

function ingredientsMatch(first, second) {
  const firstKeys = ingredientKeys(first);
  return [...ingredientKeys(second)].some((key) => firstKeys.has(key));
}

function updateIngredientStatus() {
  const count = ingredientPicker.querySelectorAll('.ingredient-chip[aria-pressed="true"]').length;
  ingredientStatus.textContent = count === 0
    ? "Aucun ingrédient sélectionné pour le moment."
    : `${count} ingrédient${count > 1 ? "s" : ""} sélectionné${count > 1 ? "s" : ""}.`;
}

function addIngredient(value) {
  const label = value.trim().replace(/\s+/g, " ");
  if (!label) {
    ingredientInput.focus();
    return;
  }

  const existingChip = [...ingredientPicker.querySelectorAll(".ingredient-chip")]
    .find((chip) => ingredientsMatch(chip.dataset.ingredient, label));

  if (existingChip) {
    existingChip.setAttribute("aria-pressed", "true");
  } else {
    const chip = document.createElement("button");
    chip.className = "ingredient-chip custom-chip";
    chip.type = "button";
    chip.dataset.ingredient = label;
    chip.setAttribute("aria-pressed", "true");
    chip.textContent = label;
    selectedIngredients.append(chip);
  }

  ingredientInput.value = "";
  updateIngredientStatus();
  ingredientInput.focus();
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function createIngredientList(title, ingredients, available) {
  const section = document.createElement("section");
  section.className = `match-list ${available ? "available-list" : "missing-list"}`;
  section.append(createTextElement("h4", "match-list-title", title));

  if (ingredients.length === 0) {
    section.append(createTextElement(
      "p",
      "match-list-empty",
      available ? "Aucun ingrédient disponible." : "Aucun ingrédient manquant."
    ));
    return section;
  }

  const list = document.createElement("ul");
  for (const ingredient of ingredients) {
    list.append(createTextElement("li", "match-ingredient", ingredient.name));
  }
  section.append(list);
  return section;
}

function createRecipeCard(result) {
  const { recipe, available, missing, percentage } = result;
  const card = document.createElement("article");
  card.className = "recipe-card result-card";

  const photo = document.createElement("div");
  photo.className = "recipe-photo result-photo";
  photo.append(createTextElement("span", "result-illustration", "🍲"));
  photo.append(createTextElement("span", "photo-tag", recipe.category));

  const content = document.createElement("div");
  content.className = "recipe-content";
  content.append(createTextElement("p", "recipe-category", "Votre compatibilité"));
  content.append(createTextElement("span", "compatibility-badge", `${percentage} %`));
  content.append(createTextElement("h3", "", recipe.name));
  content.append(createTextElement(
    "p",
    "result-meta",
    `${recipe.durationMinutes} min · ${recipe.servings} personnes`
  ));
  content.append(createIngredientList("Ingrédients disponibles", available, true));
  content.append(createIngredientList("Ingrédients manquants", missing, false));

  const detailsButton = document.createElement("button");
  detailsButton.className = "recipe-button";
  detailsButton.type = "button";
  detailsButton.dataset.openRecipe = recipe.id;
  detailsButton.append(document.createTextNode("Voir la recette"));
  detailsButton.append(createTextElement("span", "", "→"));
  content.append(detailsButton);

  card.append(photo, content);
  return card;
}

function scoreRecipe(recipe, chosenIngredients) {
  const available = [];
  const missing = [];

  for (const ingredient of recipe.ingredients) {
    const isAvailable = chosenIngredients.some((chosen) => ingredientsMatch(chosen, ingredient.name));
    (isAvailable ? available : missing).push(ingredient);
  }

  return {
    recipe,
    available,
    missing,
    percentage: Math.round((available.length / recipe.ingredients.length) * 100)
  };
}

function searchRecipes() {
  const chosenIngredients = [...ingredientPicker.querySelectorAll('.ingredient-chip[aria-pressed="true"]')]
    .map((chip) => chip.dataset.ingredient);

  if (chosenIngredients.length === 0) {
    recipeGrid.replaceChildren();
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = "Sélectionnez au moins un ingrédient";
    emptyState.querySelector("p").textContent = "Choisissez une ou plusieurs étiquettes avant de lancer la recherche.";
    recipeCount.textContent = "Ajoutez vos ingrédients pour comparer les recettes.";
    popularTitle.textContent = "Recettes adaptées à vos ingrédients";
    return;
  }

  const results = recipes
    .map((recipe) => scoreRecipe(recipe, chosenIngredients))
    .filter((result) => result.available.length > 0)
    .sort((first, second) => (
      second.percentage - first.percentage
      || second.available.length - first.available.length
      || first.recipe.name.localeCompare(second.recipe.name, "fr")
    ));

  recipeGrid.replaceChildren(...results.map(createRecipeCard));
  emptyState.hidden = results.length > 0;
  emptyState.querySelector("h3").textContent = "Aucune recette ne correspond";
  emptyState.querySelector("p").textContent = "Essayez d'ajouter un autre ingrédient ou de modifier votre sélection.";
  recipeCount.textContent = results.length > 0
    ? `${results.length} recette${results.length > 1 ? "s" : ""} classée${results.length > 1 ? "s" : ""} selon le nombre d'ingrédients disponibles.`
    : "Aucune recette ne contient les ingrédients sélectionnés.";
  popularTitle.textContent = "Recettes adaptées à vos ingrédients";
}

function showPopularRecipes() {
  recipeGrid.replaceChildren(...initialRecipeCards);
  emptyState.hidden = true;
  recipeCount.textContent = "Nos idées simples pour les repas de tous les jours.";
  popularTitle.textContent = "Recettes populaires";
}

function showRecipe(recipeId) {
  const recipe = recipes.find((item) => item.id === recipeId);
  const popularRecipe = popularRecipeDetails[recipeId];
  if (!recipe && !popularRecipe) return;

  document.querySelector("#dialog-title").textContent = recipe ? recipe.name : popularRecipe.title;
  document.querySelector("#dialog-servings").textContent = recipe
    ? `Pour ${recipe.servings} personnes · ${recipe.durationMinutes} minutes · ${recipe.category}`
    : popularRecipe.servings;
  const ingredientList = document.querySelector("#dialog-ingredients");
  const stepsList = document.querySelector("#dialog-steps");
  const ingredients = recipe
    ? recipe.ingredients.map((ingredient) => `${ingredient.quantity} ${ingredient.unit} ${ingredient.name}`)
    : popularRecipe.ingredients;
  const steps = recipe ? recipe.steps : popularRecipe.steps;
  ingredientList.replaceChildren(...ingredients.map((ingredient) => {
    const listItem = document.createElement("li");
    listItem.textContent = ingredient;
    return listItem;
  }));
  stepsList.replaceChildren(...steps.map((step) => createTextElement("li", "", step)));
  recipeDialog.showModal();
}

async function loadRecipes() {
  try {
    const response = await fetch("recipes.json");
    if (!response.ok) {
      throw new Error(`Chargement des recettes impossible (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.some((recipe) => (
      !recipe.id || !recipe.name || !Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0
    ))) {
      throw new Error("Le fichier recipes.json n'a pas le format attendu.");
    }
    recipes = data;
  } catch (error) {
    ingredientStatus.textContent = "Les recettes n'ont pas pu être chargées. Rechargez la page pour réessayer.";
    console.error("Chargement de recipes.json échoué :", error);
  }
}

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

ingredientPicker.addEventListener("click", (event) => {
  const chip = event.target.closest(".ingredient-chip");
  if (!chip) return;

  const isSelected = chip.getAttribute("aria-pressed") === "true";
  if (chip.classList.contains("custom-chip") && isSelected) {
    chip.remove();
  } else {
    chip.setAttribute("aria-pressed", String(!isSelected));
  }
  updateIngredientStatus();
});

document.querySelector("#add-ingredient").addEventListener("click", () => addIngredient(ingredientInput.value));
ingredientInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addIngredient(ingredientInput.value);
  }
});
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  searchRecipes();
});
document.querySelector("#reset-search").addEventListener("click", () => {
  ingredientPicker.querySelectorAll('.ingredient-chip[aria-pressed="true"]').forEach((chip) => {
    if (chip.classList.contains("custom-chip")) chip.remove();
    else chip.setAttribute("aria-pressed", "false");
  });
  document.querySelector("#people-count").value = "2";
  document.querySelector("#budget").value = "0";
  updateIngredientStatus();
  showPopularRecipes();
});
recipeGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-open-recipe]");
  if (button) showRecipe(button.dataset.openRecipe);
});
document.querySelector("#close-dialog").addEventListener("click", () => recipeDialog.close());
recipeDialog.addEventListener("click", (event) => {
  if (event.target === recipeDialog) recipeDialog.close();
});

loadRecipes();
