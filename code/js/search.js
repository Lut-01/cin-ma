import { rechercherFilms } from "./api.js";

const parametres = new URLSearchParams(window.location.search);
const genre = parametres.get("genre");

const MIN_LETTRES = 3;
const DELAI_MS = 400;
const PAR_PAGE = 10;

const champ = document.querySelector("#recherche");
const liste = document.querySelector("#movie-list");
const statut = document.querySelector("#statut");
const boutonPlus = document.querySelector("#charger-plus");

let termeCourant = "";
let pageCourante = 1;
let minuteur;
let derniereRequete = 0;

function afficherStatut(message, estErreur = false) {
  statut.textContent = message;
  statut.classList.toggle("erreur", estErreur);
}

function traduireErreur(message) {
  if (message === "Movie not found!") {
    return `Aucun film trouvé pour « ${termeCourant} ».`;
  }
  if (message === "Too many results.") {
    return "Trop de résultats : précisez votre recherche.";
  }
  if (message === "Request limit reached!") {
    return "Limite de requêtes OMDb atteinte pour aujourd'hui.";
  }
  return `Erreur : ${message}`;
}

function creerCarte(film) {
  const li = document.createElement("li");
  const article = document.createElement("article");
  article.className = "movie_card";

  const img = document.createElement("img");
  img.src = film.Poster !== "N/A" ? film.Poster : "img/popcorn.png";
  img.alt = `Affiche du film ${film.Title}`;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    img.src = "img/popcorn.png";
  });

  const description = document.createElement("div");
  description.className = "description";

  const titre = document.createElement("h2");
  titre.textContent = film.Title;

  const annee = document.createElement("p");
  annee.className = "annee";
  annee.textContent = film.Year;

  const lien = document.createElement("a");
  lien.className = "bouton";
  lien.href = `movie.html?id=${film.imdbID}`;
  lien.textContent = "En savoir plus";

  const precision = document.createElement("span");
  precision.className = "surligner";
  precision.textContent = ` sur ${film.Title}`;
  lien.append(precision);

  description.append(titre, annee, lien);
  article.append(img, description);
  li.append(article);
  return li;
}

function lancerRecherche() {
  const terme = champ.value.trim();
  liste.replaceChildren();
  boutonPlus.hidden = true;

  if (terme.length < MIN_LETTRES) {
    derniereRequete++;
    afficherStatut(
      `Tapez au moins ${MIN_LETTRES} lettres pour lancer la recherche.`,
    );
    return;
  }

  termeCourant = terme;
  pageCourante = 1;
  chargerPage();
}

async function chargerPage() {
  const idRequete = ++derniereRequete;
  boutonPlus.disabled = true;
  afficherStatut("Recherche en cours…");

  try {
    const films = await rechercherFilms(termeCourant, pageCourante);
    if (idRequete !== derniereRequete) return; // une recherche plus récente a été lancée

    liste.append(...films.map(creerCarte));
    afficherStatut(`Résultats pour « ${termeCourant} ».`);

    boutonPlus.hidden = films.length < PAR_PAGE;
  } catch (erreur) {
    if (idRequete !== derniereRequete) return;

    if (pageCourante > 1) {
      boutonPlus.hidden = true;
      afficherStatut(`Résultats pour « ${termeCourant} » : c'est tout.`);
    } else {
      afficherStatut(traduireErreur(erreur.message), true);
    }
  } finally {
    if (idRequete === derniereRequete) {
      boutonPlus.disabled = false;
    }
  }
}

champ.addEventListener("input", () => {
  clearTimeout(minuteur);
  minuteur = setTimeout(lancerRecherche, DELAI_MS);
});

boutonPlus.addEventListener("click", () => {
  pageCourante++;
  chargerPage();
});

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

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("theme");

    const isDarkTheme = document.body.classList.contains("theme");

    sessionStorage.setItem("theme", isDarkTheme ? "dark" : "light");

    updateThemeToggle();
  });
}
