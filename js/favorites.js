const FAVORITES_STORAGE_KEY = "mijotefacile-favorites";
const favoritesGrid = document.querySelector("#favorites-grid");
const favoritesCount = document.querySelector("#favorites-count");
const favoritesEmpty = document.querySelector("#favorites-empty");
const favoritesStatus = document.querySelector("#favorites-status");
const yearElement = document.querySelector("#current-year");
let recipes = [];
let favoriteIds = [];

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function formatFcfa(amount) {
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount);
}

function readFavorites() {
  try {
    const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (saved === null) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== "string")) {
      throw new Error("Les favoris enregistrés n'ont pas le format attendu.");
    }
    return [...new Set(parsed)];
  } catch (error) {
    favoritesStatus.textContent = "Les favoris n'ont pas pu être lus dans ce navigateur.";
    console.error("Lecture des favoris impossible :", error);
    return [];
  }
}

function renderFavorites() {
  const favorites = favoriteIds
    .map((id) => recipes.find((recipe) => recipe.id === id))
    .filter(Boolean);

  favoritesGrid.replaceChildren(...favorites.map((recipe) => {
    const card = document.createElement("article");
    card.className = "recipe-card result-card";

    const photo = document.createElement("div");
    photo.className = "recipe-photo result-photo";
    photo.append(createTextElement("span", "result-illustration", "🍲"));
    photo.append(createTextElement("span", "photo-tag", recipe.category));

    const content = document.createElement("div");
    content.className = "recipe-content";
    content.append(createTextElement("p", "recipe-category", "Votre recette favorite"));
    content.append(createTextElement("h2", "favorite-card-title", recipe.name));
    content.append(createTextElement(
      "p",
      "result-meta",
      `${recipe.durationMinutes} min · ${recipe.servings} personnes`
    ));
    const cost = Math.round(recipe.estimatedCostFcfa);
    const costLine = document.createElement("p");
    costLine.className = "estimated-cost";
    costLine.append(document.createTextNode("Coût indicatif : "));
    costLine.append(createTextElement("strong", "", `${formatFcfa(cost)} FCFA`));
    content.append(costLine);

    const actions = document.createElement("div");
    actions.className = "favorite-actions";
    const viewLink = document.createElement("a");
    viewLink.className = "recipe-button favorite-view-link";
    viewLink.href = `recettes/${encodeURIComponent(recipe.id)}.html`;
    viewLink.append(document.createTextNode("Voir la recette"));
    viewLink.append(createTextElement("span", "", "→"));
    const removeButton = createTextElement("button", "favorite-remove", "Retirer ♡");
    removeButton.type = "button";
    removeButton.dataset.removeFavorite = recipe.id;
    removeButton.setAttribute("aria-label", `Retirer ${recipe.name} des favoris`);
    actions.append(viewLink, removeButton);
    content.append(actions);
    card.append(photo, content);
    return card;
  }));

  const favoriteCount = favorites.length;
  favoritesCount.textContent = `${favoriteCount} recette${favoriteCount === 1 ? "" : "s"} enregistrée${favoriteCount === 1 ? "" : "s"}.`;
  favoritesEmpty.hidden = favoriteCount > 0;
  if (favoriteIds.length !== favoriteCount) {
    favoritesStatus.textContent = "Une recette favorite n'est plus disponible dans la base et a été ignorée.";
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    renderFavorites();
  } catch (error) {
    favoritesStatus.textContent = "Impossible d'enregistrer les favoris dans ce navigateur.";
    console.error("Enregistrement des favoris impossible :", error);
  }
}

favoritesGrid.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-favorite]");
  if (!removeButton) return;
  favoriteIds = favoriteIds.filter((id) => id !== removeButton.dataset.removeFavorite);
  favoritesStatus.textContent = "Recette retirée des favoris.";
  saveFavorites();
});

async function initializeFavorites() {
  try {
    const response = await fetch("recipes.json");
    if (!response.ok) throw new Error(`Chargement des recettes impossible (HTTP ${response.status}).`);
    recipes = await response.json();
    if (!Array.isArray(recipes)) throw new Error("Le fichier recipes.json n'a pas le format attendu.");
    favoriteIds = readFavorites();
    renderFavorites();
  } catch (error) {
    favoritesCount.textContent = "Les recettes n'ont pas pu être chargées.";
    favoritesStatus.textContent = "Rechargez la page pour réessayer.";
    console.error("Initialisation des favoris échouée :", error);
  }
}

if (yearElement) yearElement.textContent = String(new Date().getFullYear());
initializeFavorites();
