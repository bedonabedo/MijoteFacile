const yearElement = document.querySelector("#current-year");
const searchForm = document.querySelector("#recipe-search");
const ingredientInput = document.querySelector("#ingredient-input");
const ingredientPicker = document.querySelector("#ingredient-picker");
const selectedIngredients = document.querySelector("#selected-ingredients");
const ingredientStatus = document.querySelector("#ingredient-status");
const peopleSelect = document.querySelector("#people-count");
const budgetSelect = document.querySelector("#budget");
const recipeCards = [...document.querySelectorAll(".recipe-card")];
const recipeCount = document.querySelector("#recipe-count");
const emptyState = document.querySelector("#empty-state");
const recipeDialog = document.querySelector("#recipe-dialog");

const recipeDetails = {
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
  return value.trim().toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function updateIngredientStatus() {
  const count = ingredientPicker.querySelectorAll('.ingredient-chip[aria-pressed="true"]').length;
  ingredientStatus.textContent = count === 0
    ? "Aucun ingrédient sélectionné pour le moment."
    : `${count} ingrédient${count > 1 ? "s" : ""} sélectionné${count > 1 ? "s" : ""}.`;
}

function addIngredient(value) {
  const label = value.trim();
  if (!label) {
    ingredientInput.focus();
    return;
  }

  const normalized = normalizeIngredient(label);
  const existingChip = [...ingredientPicker.querySelectorAll(".ingredient-chip")]
    .find((chip) => normalizeIngredient(chip.dataset.ingredient) === normalized);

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

function showAllRecipes() {
  recipeCards.forEach((card) => { card.hidden = false; });
  emptyState.hidden = true;
  recipeCount.textContent = "Nos idées simples pour les repas de tous les jours.";
}

function searchRecipes() {
  const chosenIngredients = [...ingredientPicker.querySelectorAll('.ingredient-chip[aria-pressed="true"]')]
    .map((chip) => normalizeIngredient(chip.dataset.ingredient));
  const people = Number(peopleSelect.value);
  const budget = Number(budgetSelect.value);
  let visibleCount = 0;

  recipeCards.forEach((card) => {
    const recipeIngredients = card.dataset.ingredients.split(",").map(normalizeIngredient);
    const matchesIngredients = chosenIngredients.length === 0
      || chosenIngredients.some((ingredient) => recipeIngredients.includes(ingredient));
    const matchesBudget = budget === 0 || Number(card.dataset.pricePerPerson) * people <= budget;
    card.hidden = !(matchesIngredients && matchesBudget);
    if (!card.hidden) visibleCount += 1;
  });

  emptyState.hidden = visibleCount > 0;
  recipeCount.textContent = visibleCount === 0
    ? "Aucun résultat pour cette combinaison."
    : `${visibleCount} idée${visibleCount > 1 ? "s" : ""} trouvée${visibleCount > 1 ? "s" : ""} parmi nos recettes de démonstration.`;
  document.querySelector("#popular-title").textContent = "Nos idées pour vous";
}

function showRecipe(recipeId) {
  const recipe = recipeDetails[recipeId];
  if (!recipe) return;

  document.querySelector("#dialog-title").textContent = recipe.title;
  document.querySelector("#dialog-servings").textContent = recipe.servings;
  const ingredientList = document.querySelector("#dialog-ingredients");
  const stepsList = document.querySelector("#dialog-steps");
  ingredientList.replaceChildren(...recipe.ingredients.map((item) => {
    const listItem = document.createElement("li");
    listItem.textContent = item;
    return listItem;
  }));
  stepsList.replaceChildren(...recipe.steps.map((step) => {
    const listItem = document.createElement("li");
    listItem.textContent = step;
    return listItem;
  }));
  recipeDialog.showModal();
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
  peopleSelect.value = "2";
  budgetSelect.value = "0";
  document.querySelector("#popular-title").textContent = "Recettes populaires";
  updateIngredientStatus();
  showAllRecipes();
});
document.querySelector("#recipe-grid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-open-recipe]");
  if (button) showRecipe(button.dataset.openRecipe);
});
document.querySelector("#close-dialog").addEventListener("click", () => recipeDialog.close());
recipeDialog.addEventListener("click", (event) => {
  if (event.target === recipeDialog) recipeDialog.close();
});
