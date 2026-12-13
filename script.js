const username = "AlbertMkwanda";
const apiUrl = `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`;
const fallbackRepositories = [
  { name: "albertmkwanda.github.io", description: "Personal portfolio website for Albert Mkwanda", language: null },
  { name: "information-gathering-reconnaissance", description: null, language: "Python" },
  { name: "university-admission-expert-system", description: null, language: "Python" },
  { name: "firewall-configuration-and-testing", description: null, language: "PowerShell" },
  { name: "bug-free-palm-tree", description: "A mobile money transaction fraud detection application", language: "Python" },
  { name: "madvnet-flask", description: null, language: "Python" },
  { name: "madvnet", description: "ML Code", language: "Jupyter Notebook" },
  { name: "JS-Programming-2331351001-AlbertMkwanda", description: "Class assignment for Web Technologies", language: "Jupyter Notebook" },
  { name: "lendhub", description: "Lendhub mobile app", language: "TypeScript" },
  { name: "nms", description: "Network Monitoring System", language: "Python" },
  { name: "MobileApp_Assignment_AlbertMkwanda_BSC351_2", description: "Lecture Student Grades Application", language: "Kotlin" },
  { name: "MobileApp_Assignment_AlbertMkwanda_BSC351", description: "Campus Guide Mobile Application", language: "Kotlin" },
  { name: "hms", description: "Hotel Management System Hybrid App", language: "CSS" },
].map((repository) => ({
  ...repository,
  html_url: `https://github.com/${username}/${repository.name}`,
  stargazers_count: 0,
  forks_count: 0,
  updated_at: "",
}));

const grid = document.querySelector("#project-grid");
const searchInput = document.querySelector("#repo-search");
const sortSelect = document.querySelector("#repo-sort");
const languageFilters = document.querySelector("#language-filters");
const emptyState = document.querySelector("#empty-state");
const repoCount = document.querySelector("#repo-count");
const languageCount = document.querySelector("#language-count");
const repoStatus = document.querySelector("#repo-status");

const languageColors = {
  CSS: "#4271b7",
  HTML: "#e36d42",
  JavaScript: "#d8ae31",
  Jupyter: "#df774a",
  "Jupyter Notebook": "#df774a",
  Kotlin: "#9363cf",
  Python: "#5284a8",
  PowerShell: "#2879b8",
  TypeScript: "#3178c6",
};

const accentColors = ["#d3ec91", "#e58468", "#a5c9b5", "#d6bd7e", "#9eb8cc"];
let repositories = [];
let selectedLanguage = "all";

function createIcon(name) {
  const paths = {
    star: '<path d="m8 1.7 1.95 3.95 4.36.63-3.15 3.07.74 4.34L8 11.64l-3.9 2.05.74-4.34-3.15-3.07 4.36-.63L8 1.7Z"/>',
    fork: '<circle cx="6" cy="4" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="6" cy="14" r="2"/><path d="M6 6v6m2-8h2a2 2 0 0 1 2 2v2"/>',
    arrow: '<path d="M5 11 11 5M5 5h6v6"/>',
  };
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", name === "fork" ? "0 0 16 16" : "0 0 16 16");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = paths[name];
  return icon;
}

function makeProjectCard(repository, index) {
  const card = document.createElement("article");
  card.className = "project-card";
  card.style.setProperty("--card-accent", accentColors[index % accentColors.length]);

  const topline = document.createElement("div");
  topline.className = "project-topline";

  const number = document.createElement("span");
  number.className = "project-index";
  number.textContent = `PROJECT / ${String(index + 1).padStart(2, "0")}`;
  topline.append(number);

  if (repository.language) {
    const language = document.createElement("span");
    language.className = "language-tag";
    language.style.setProperty("--language-color", languageColors[repository.language] || "#8a9a8f");
    language.textContent = repository.language;
    topline.append(language);
  }

  const title = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = repository.html_url;
  titleLink.target = "_blank";
  titleLink.rel = "noreferrer";
  titleLink.textContent = repository.name;
  title.append(titleLink);

  const description = document.createElement("p");
  description.className = "project-description";
  description.textContent = repository.description || "Explore the source, files, and project notes on GitHub.";

  const stats = document.createElement("div");
  stats.className = "project-stats";
  const stars = document.createElement("span");
  stars.append(createIcon("star"), document.createTextNode(String(repository.stargazers_count || 0)));
  const forks = document.createElement("span");
  forks.append(createIcon("fork"), document.createTextNode(String(repository.forks_count || 0)));
  const link = document.createElement("a");
  link.className = "project-link";
  link.href = repository.html_url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.append(document.createTextNode("Explore"), createIcon("arrow"));
  stats.append(stars, forks, link);

  card.append(topline, title, description, stats);
  return card;
}

function renderFilters() {
  const languages = [...new Set(repositories.map((repository) => repository.language).filter(Boolean))]
    .sort((first, second) => first.localeCompare(second));
  languageCount.textContent = String(languages.length);

  for (const language of languages) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.dataset.language = language;
    button.setAttribute("aria-pressed", "false");
    button.textContent = language;
    languageFilters.append(button);
  }
}

function renderRepositories() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visibleRepositories = repositories
    .filter((repository) => selectedLanguage === "all" || repository.language === selectedLanguage)
    .filter((repository) => `${repository.name} ${repository.description || ""} ${repository.language || ""}`.toLocaleLowerCase().includes(query))
    .sort((first, second) => {
      if (sortSelect.value === "stars") return (second.stargazers_count || 0) - (first.stargazers_count || 0);
      if (sortSelect.value === "name") return first.name.localeCompare(second.name);
      return new Date(second.updated_at || 0) - new Date(first.updated_at || 0);
    });

  grid.replaceChildren(...visibleRepositories.map(makeProjectCard));
  emptyState.hidden = visibleRepositories.length !== 0;
}

languageFilters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-language]");
  if (!button) return;

  selectedLanguage = button.dataset.language;
  for (const filter of languageFilters.querySelectorAll("button")) {
    const isActive = filter === button;
    filter.classList.toggle("is-active", isActive);
    filter.setAttribute("aria-pressed", String(isActive));
  }
  renderRepositories();
});

searchInput.addEventListener("input", renderRepositories);
sortSelect.addEventListener("change", renderRepositories);

async function loadRepositories() {
  try {
    const response = await fetch(apiUrl, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);

    const data = await response.json();
    repositories = data.filter((repository) => !repository.private);
    repoStatus.textContent = "Live from GitHub";
  } catch {
    repositories = fallbackRepositories;
    repoStatus.textContent = "Showing the latest saved list";
  }

  repositories.sort((first, second) => new Date(second.updated_at || 0) - new Date(first.updated_at || 0));
  repoCount.textContent = String(repositories.length);
  grid.setAttribute("aria-busy", "false");
  renderFilters();
  renderRepositories();
}

loadRepositories();