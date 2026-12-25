const yearElement = document.querySelector("#current-year");
const searchForm = document.querySelector("#recipe-search");
const ingredientInput = document.querySelector("#ingredient-input");
const ingredientPicker = document.querySelector("#ingredient-picker");
const selectedIngredients = document.querySelector("#selected-ingredients");
const ingredientStatus = document.querySelector("#ingredient-status");
const peopleSelect = document.querySelector("#people-count");
const budgetInput = document.querySelector("#budget");
const recipeGrid = document.querySelector("#recipe-grid");
const recipeCount = document.querySelector("#recipe-count");
const popularTitle = document.querySelector("#popular-title");
const emptyState = document.querySelector("#empty-state");
const recipeDialog = document.querySelector("#recipe-dialog");
const favoriteStatus = document.querySelector("#favorite-status");
const initialRecipeCards = [...recipeGrid.children];
const FAVORITES_STORAGE_KEY = "mijotefacile-favorites";
let recipes = [];
let hasSearched = false;
let currentDialogRecipeId = null;
let favoriteIds = new Set();

const popularRecipeDetails = {
  riz: {
    title: "Riz sauté aux légumes",
    servings: 4,
    durationMinutes: 25,
    difficulty: "Facile",
    ingredients: [
      { name: "riz cuit", quantity: 300, unit: "g" },
      { name: "carotte", quantity: 1, unit: "pièce" },
      { name: "oignon", quantity: 1, unit: "pièce" },
      { name: "poivron", quantity: 1, unit: "pièce" },
      { name: "huile", quantity: 2, unit: "c. à soupe" },
      { name: "sel et poivre", quantity: 1, unit: "pincée" }
    ],
    steps: ["Émincez l'oignon et coupez les légumes en petits dés.", "Faites revenir l'oignon et les légumes dans une poêle chaude avec l'huile.", "Ajoutez le riz cuit, mélangez et faites sauter quelques minutes. Assaisonnez avant de servir."]
  },
  pates: {
    title: "Pâtes à la tomate maison",
    servings: 4,
    durationMinutes: 20,
    difficulty: "Facile",
    ingredients: [
      { name: "pâtes", quantity: 400, unit: "g" },
      { name: "tomates mûres", quantity: 4, unit: "pièces" },
      { name: "oignon", quantity: 1, unit: "pièce" },
      { name: "huile", quantity: 1, unit: "c. à soupe" },
      { name: "sel, poivre et herbes", quantity: 1, unit: "pincée" }
    ],
    steps: ["Faites cuire les pâtes dans une casserole d'eau salée.", "Faites revenir l'oignon émincé, puis ajoutez les tomates coupées en dés et les herbes.", "Laissez mijoter quelques minutes. Mélangez avec les pâtes égouttées et servez chaud."]
  },
  omelette: {
    title: "Omelette tomate & oignon",
    servings: 2,
    durationMinutes: 15,
    difficulty: "Très facile",
    ingredients: [
      { name: "œufs", quantity: 4, unit: "pièces" },
      { name: "tomate", quantity: 1, unit: "pièce" },
      { name: "oignon", quantity: 1, unit: "petit" },
      { name: "huile", quantity: 1, unit: "c. à soupe" },
      { name: "sel et poivre", quantity: 1, unit: "pincée" }
    ],
    steps: ["Battez les œufs avec le sel et le poivre.", "Faites revenir l'oignon et la tomate en petits morceaux dans une poêle huilée.", "Versez les œufs battus et faites cuire doucement jusqu'à la consistance souhaitée."]
  },
  salade: {
    title: "Salade croquante à l'avocat",
    servings: 2,
    durationMinutes: 15,
    difficulty: "Facile",
    ingredients: [
      { name: "avocat mûr", quantity: 1, unit: "pièce" },
      { name: "tomates", quantity: 2, unit: "pièces" },
      { name: "feuilles de salade", quantity: 4, unit: "feuilles" },
      { name: "oignon", quantity: 1, unit: "petit" },
      { name: "jus de citron et huile", quantity: 1, unit: "c. à soupe" },
      { name: "sel et poivre", quantity: 1, unit: "pincée" }
    ],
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

function createFavoriteButton(recipeId, recipeName) {
  const button = createTextElement("button", "favorite-toggle", "♡");
  button.type = "button";
  button.dataset.favoriteToggle = recipeId;
  button.setAttribute("aria-pressed", String(favoriteIds.has(recipeId)));
  button.setAttribute(
    "aria-label",
    `${favoriteIds.has(recipeId) ? "Retirer" : "Ajouter"} ${recipeName} ${favoriteIds.has(recipeId) ? "des" : "aux"} favoris`
  );
  return button;
}

function updateFavoriteButtons() {
  document.querySelectorAll("[data-favorite-toggle]").forEach((button) => {
    const isFavorite = favoriteIds.has(button.dataset.favoriteToggle);
    button.setAttribute("aria-pressed", String(isFavorite));
    button.textContent = isFavorite ? "♥" : "♡";
    button.setAttribute(
      "aria-label",
      `${isFavorite ? "Retirer" : "Ajouter"} cette recette ${isFavorite ? "des" : "aux"} favoris`
    );
  });
}

function loadFavoriteIds() {
  try {
    const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (saved === null) return;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== "string")) {
      throw new Error("Les favoris enregistrés n'ont pas le format attendu.");
    }
    favoriteIds = new Set(parsed);
  } catch (error) {
    favoriteStatus.textContent = "Les favoris enregistrés n'ont pas pu être lus.";
    console.error("Lecture des favoris impossible :", error);
  }
}

function toggleFavorite(recipeId) {
  const nextFavorites = new Set(favoriteIds);
  if (nextFavorites.has(recipeId)) nextFavorites.delete(recipeId);
  else nextFavorites.add(recipeId);

  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...nextFavorites]));
    favoriteIds = nextFavorites;
    updateFavoriteButtons();
    favoriteStatus.textContent = favoriteIds.has(recipeId)
      ? "Recette ajoutée aux favoris."
      : "Recette retirée des favoris.";
    window.dispatchEvent(new CustomEvent("mijotefacile:favorites-updated"));
  } catch (error) {
    favoriteStatus.textContent = "Impossible d'enregistrer ce favori dans le navigateur.";
    console.error("Enregistrement du favori impossible :", error);
  }
}

function selectedServings() {
  return Number(peopleSelect.value) || 2;
}

function formatFcfa(amount) {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount);
}

function formatQuantity(amount) {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(amount);
}

function estimatedRecipeCost(recipe, servings = selectedServings()) {
  return Math.round((recipe.estimatedCostFcfa * servings) / recipe.servings);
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
  const servings = selectedServings();
  const card = document.createElement("article");
  card.className = "recipe-card result-card";

  const photo = document.createElement("div");
  photo.className = "recipe-photo result-photo";
  photo.append(createTextElement("span", "result-illustration", "🍲"));
  photo.append(createTextElement("span", "photo-tag", recipe.category));
  photo.append(createFavoriteButton(recipe.id, recipe.name));

  const content = document.createElement("div");
  content.className = "recipe-content";
  content.append(createTextElement("p", "recipe-category", "Votre compatibilité"));
  content.append(createTextElement("span", "compatibility-badge", `${percentage} %`));
  content.append(createTextElement("h3", "", recipe.name));
  content.append(createTextElement(
    "p",
    "result-meta",
    `${recipe.durationMinutes} min · ${servings} personne${servings > 1 ? "s" : ""}`
  ));
  const cost = document.createElement("p");
  cost.className = "estimated-cost";
  cost.append(document.createTextNode("Coût total estimatif : "));
  cost.append(createTextElement("strong", "", `${formatFcfa(estimatedRecipeCost(recipe, servings))} FCFA`));
  content.append(cost);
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
  hasSearched = true;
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

  const ingredientMatches = recipes
    .map((recipe) => scoreRecipe(recipe, chosenIngredients))
    .filter((result) => result.available.length > 0)
    .sort((first, second) => (
      second.percentage - first.percentage
      || second.available.length - first.available.length
      || first.recipe.name.localeCompare(second.recipe.name, "fr")
    ));
  const budget = budgetInput.value === "" ? null : Number(budgetInput.value);
  const results = ingredientMatches.filter((result) => (
    budget === null || estimatedRecipeCost(result.recipe) <= budget
  ));

  recipeGrid.replaceChildren(...results.map(createRecipeCard));
  emptyState.hidden = results.length > 0;
  emptyState.querySelector("h3").textContent = ingredientMatches.length > 0
    ? "Aucune recette ne respecte ce budget"
    : "Aucune recette ne correspond";
  emptyState.querySelector("p").textContent = ingredientMatches.length > 0
    ? "Augmentez votre budget ou choisissez un autre nombre de personnes."
    : "Essayez d'ajouter un autre ingrédient ou de modifier votre sélection.";
  recipeCount.textContent = results.length > 0
    ? `${results.length} recette${results.length > 1 ? "s" : ""} compatible${results.length > 1 ? "s" : ""} avec votre sélection${budget !== null ? ` et votre budget de ${formatFcfa(budget)} FCFA` : ""}.`
    : ingredientMatches.length > 0
      ? `Aucune recette estimée à ${formatFcfa(budget)} FCFA ou moins pour ${selectedServings()} personne${selectedServings() > 1 ? "s" : ""}.`
      : "Aucune recette ne contient les ingrédients sélectionnés.";
  popularTitle.textContent = "Recettes adaptées à vos ingrédients";
}

function showPopularRecipes() {
  hasSearched = false;
  recipeGrid.replaceChildren(...initialRecipeCards);
  emptyState.hidden = true;
  recipeCount.textContent = "Nos idées simples pour les repas de tous les jours.";
  popularTitle.textContent = "Recettes populaires";
}

function renderRecipeDetails(recipeId) {
  const recipe = recipes.find((item) => item.id === recipeId);
  const popularRecipe = popularRecipeDetails[recipeId];
  if (!recipe && !popularRecipe) return;

  const details = recipe || popularRecipe;
  const servings = selectedServings();
  document.querySelector("#dialog-title").textContent = recipe ? recipe.name : popularRecipe.title;
  document.querySelector("#dialog-servings").textContent = recipe
    ? `Pour ${servings} personnes · ${recipe.durationMinutes} minutes · ${recipe.category}`
    : `Pour ${servings} personnes · ${popularRecipe.durationMinutes} minutes · ${popularRecipe.difficulty}`;
  const ingredientList = document.querySelector("#dialog-ingredients");
  const stepsList = document.querySelector("#dialog-steps");
  ingredientList.replaceChildren(...details.ingredients.map((ingredient) => {
    const scaledQuantity = ingredient.quantity * (servings / details.servings);
    return createTextElement(
      "li",
      "",
      `${formatQuantity(scaledQuantity)} ${ingredient.unit} ${ingredient.name}`
    );
  }));
  stepsList.replaceChildren(...details.steps.map((step) => createTextElement("li", "", step)));
}

function showRecipe(recipeId) {
  if (!recipes.some((item) => item.id === recipeId) && !popularRecipeDetails[recipeId]) return;
  currentDialogRecipeId = recipeId;
  renderRecipeDetails(recipeId);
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
      !recipe.id
      || !recipe.name
      || !Number.isFinite(recipe.servings)
      || recipe.servings <= 0
      || !Number.isFinite(recipe.estimatedCostFcfa)
      || recipe.estimatedCostFcfa < 0
      || !Array.isArray(recipe.ingredients)
      || recipe.ingredients.length === 0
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

loadFavoriteIds();
updateFavoriteButtons();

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
  peopleSelect.value = "2";
  budgetInput.value = "";
  updateIngredientStatus();
  showPopularRecipes();
});
function updateSearchOptions() {
  if (hasSearched) searchRecipes();
  if (recipeDialog.open && currentDialogRecipeId) renderRecipeDetails(currentDialogRecipeId);
}

peopleSelect.addEventListener("change", updateSearchOptions);
budgetInput.addEventListener("input", updateSearchOptions);
recipeGrid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite-toggle]");
  if (favoriteButton) {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(favoriteButton.dataset.favoriteToggle);
    return;
  }
  const button = event.target.closest("[data-open-recipe]");
  if (button) showRecipe(button.dataset.openRecipe);
});
document.querySelector("#close-dialog").addEventListener("click", () => recipeDialog.close());
recipeDialog.addEventListener("close", () => {
  currentDialogRecipeId = null;
});
recipeDialog.addEventListener("click", (event) => {
  if (event.target === recipeDialog) recipeDialog.close();
});

loadRecipes();
