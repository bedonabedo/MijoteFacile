const favoriteKey = "mijotefacile-favorites";
const recipeId = document.body.dataset.recipeId;
const favoriteButton = document.querySelector("[data-favorite-toggle]");
const favoriteStatus = document.querySelector("#recipe-favorite-status");
const servingInput = document.querySelector("#recipe-servings");
const costElement = document.querySelector("#recipe-cost");

function savedFavorites() {
  const saved = localStorage.getItem(favoriteKey);
  if (saved === null) return [];
  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== "string")) {
    throw new Error("Les favoris enregistrés n'ont pas le format attendu.");
  }
  return [...new Set(parsed)];
}

function updateFavoriteButton() {
  const isFavorite = savedFavorites().includes(recipeId);
  favoriteButton.textContent = isFavorite ? "♥" : "♡";
  favoriteButton.setAttribute("aria-pressed", String(isFavorite));
  favoriteButton.setAttribute(
    "aria-label",
    `${isFavorite ? "Retirer" : "Ajouter"} cette recette ${isFavorite ? "des" : "aux"} favoris`
  );
}

function updateRecipeQuantities() {
  const servings = Math.max(1, Number(servingInput.value) || 1);
  servingInput.value = String(servings);
  const baseServings = Number(costElement.dataset.baseServings);

  document.querySelectorAll(".recipe-page-list [data-quantity]").forEach((item) => {
    const quantity = Number(item.dataset.quantity) * servings / baseServings;
    const formattedQuantity = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(quantity);
    item.textContent = `${formattedQuantity} ${item.dataset.unit} ${item.dataset.name}`;
  });

  const total = Math.round(Number(costElement.dataset.baseCost) * servings / baseServings);
  costElement.textContent = `${new Intl.NumberFormat("fr-FR").format(total)} FCFA`;
}

favoriteButton.addEventListener("click", () => {
  try {
    const favorites = savedFavorites();
    const updated = favorites.includes(recipeId)
      ? favorites.filter((id) => id !== recipeId)
      : [...favorites, recipeId];
    localStorage.setItem(favoriteKey, JSON.stringify(updated));
    updateFavoriteButton();
    favoriteStatus.textContent = updated.includes(recipeId)
      ? "Recette ajoutée aux favoris."
      : "Recette retirée des favoris.";
  } catch (error) {
    favoriteStatus.textContent = "Impossible d'enregistrer ce favori dans le navigateur.";
    console.error("Enregistrement du favori impossible :", error);
  }
});

servingInput.addEventListener("input", updateRecipeQuantities);

try {
  updateFavoriteButton();
} catch (error) {
  favoriteStatus.textContent = "Les favoris enregistrés n'ont pas pu être lus.";
  console.error("Lecture des favoris impossible :", error);
}
updateRecipeQuantities();
