import { getFilmParId, rechercherFilms } from "./api.js";

const TERME = "adventure";
const MAX_PAGES = 10;
const VITESSE_SURVOL = 3;
const MARGE_CHARGEMENT = 600;

let page = 1;
let enCours = false;
let termine = false;
let defilementId = null;
const cache = new Map();

const liste = document.getElementById("movie-list");
const boutonGauche = document.getElementById("precedent");
const boutonDroite = document.getElementById("suivant");
const statut = document.getElementById("statut");

function getFilm(id) {
  if (!cache.has(id)) {
    cache.set(
      id,
      getFilmParId(id).catch((erreur) => {
        cache.delete(id);
        throw erreur;
      }),
    );
  }
  return cache.get(id);
}

function creerCarte(film) {
  const li = document.createElement("li");
  const article = document.createElement("article");
  article.className = "movie_card";

  const img = document.createElement("img");
  img.src = film.Poster !== "N/A" ? film.Poster : "img/popcorn.png";
  img.alt = `Affiche du film ${film.Title}`;
  img.loading = "lazy";

  const description = document.createElement("div");
  description.className = "description";

  const lien = document.createElement("a");
  lien.className = "bouton";
  lien.href = `movie.html?id=${film.imdbID}`;
  lien.textContent = "En savoir plus";

  description.append(lien);
  article.append(img, description);
  li.append(article);
  return li;
}

async function chargerLot() {
  if (enCours || termine) return;
  enCours = true;
  statut.textContent = "Chargement des films...";

  try {
    const resultats = await rechercherFilms(TERME, page);
    const films = await Promise.all(resultats.map((r) => getFilm(r.imdbID)));
    liste.append(...films.map(creerCarte));
    page++;
    statut.textContent = "Films mis à jour.";
  } catch (erreur) {
    termine = true;
    statut.textContent = "Impossible de charger d'autres films.";
    console.error(erreur);
  } finally {
    enCours = false;
    if (page > MAX_PAGES) {
      termine = true;
      statut.textContent = "Vous avez vu tous les films.";
    }
    verifierRemplissage();
  }
}

function verifierRemplissage() {
  const presDuBout =
    liste.scrollLeft + liste.clientWidth >=
    liste.scrollWidth - MARGE_CHARGEMENT;
  if (presDuBout) chargerLot();
}

function majBoutonGauche() {
  boutonGauche.disabled = liste.scrollLeft <= 0;
}

function avancerRapidement(direction) {
  const carte = liste.querySelector("li");
  if (!carte) return;

  const espace = parseFloat(getComputedStyle(liste).columnGap) || 0;
  const pas = carte.offsetWidth + espace;
  const nombreDeFilms = 10;

  liste.scrollBy({ left: direction * pas * nombreDeFilms, behavior: "smooth" });
}

function boucleDefilement(direction) {
  liste.scrollLeft += direction * VITESSE_SURVOL;
  defilementId = requestAnimationFrame(() => boucleDefilement(direction));
}

function demarrerDefilement(direction) {
  arreterDefilement();
  defilementId = requestAnimationFrame(() => boucleDefilement(direction));
}

function arreterDefilement() {
  cancelAnimationFrame(defilementId);
  defilementId = null;
}

liste.addEventListener("scroll", () => {
  majBoutonGauche();
  verifierRemplissage();
});

boutonDroite.addEventListener("click", () => avancerRapidement(1));
boutonGauche.addEventListener("click", () => avancerRapidement(-1));

boutonDroite.addEventListener("mouseenter", () => demarrerDefilement(1));
boutonDroite.addEventListener("mouseleave", arreterDefilement);
boutonGauche.addEventListener("mouseenter", () => demarrerDefilement(-1));
boutonGauche.addEventListener("mouseleave", arreterDefilement);

majBoutonGauche();
chargerLot();

const themeToggle = document.getElementById("themeToggle");

const savedTheme = sessionStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("theme");
}

function updateThemeToggle() {
  const isDarkTheme = document.body.classList.contains("theme");

  themeToggle.setAttribute("aria-pressed", isDarkTheme);

  themeToggle.setAttribute(
    "aria-label",
    isDarkTheme ? "Activer le thème jour" : "Activer le thème nuit",
  );

  themeToggle.querySelector(".texte_enseigne").textContent = isDarkTheme
    ? "LUMIÈRE"
    : "ACTION";
}

if (themeToggle) {
  updateThemeToggle();

  // Changement de thème au clic
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("theme");

    const isDarkTheme = document.body.classList.contains("theme");

    sessionStorage.setItem("theme", isDarkTheme ? "dark" : "light");

    updateThemeToggle();
  });
}
