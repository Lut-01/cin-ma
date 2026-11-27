import { getFilmParId, rechercherFilms } from "./api.js";

// Le mot-clé qui détermine les films. Tu peux le changer (ex. "war", "space", "love").
const TERME = "adventure";
const MAX_PAGES = 10; // OMDb ne renvoie pas plus de 100 résultats par recherche
const VITESSE_SURVOL = 3; // pixels par image quand le pointeur reste sur une flèche
const MARGE_CHARGEMENT = 600; // on charge la suite quand il reste moins de 600 px à droite

let page = 1;
let enCours = false;
let termine = false;
let defilementId = null;
const cache = new Map(); // détails déjà reçus, pour ne pas rappeler l'API

const liste = document.getElementById("movie-list");
const boutonGauche = document.getElementById("precedent");
const boutonDroite = document.getElementById("suivant");
const statut = document.getElementById("statut");

// Récupère les détails d'un film (résumé, etc.), en gardant le résultat en mémoire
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

// Crée une carte de film : seulement l'affiche et le bouton « En savoir plus »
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

// Charge la page de résultats suivante et l'ajoute à droite de la liste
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
    termine = true; // on s'arrête pour ne pas relancer la demande en boucle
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

// Si on est presque au bout de la liste, on charge la suite
function verifierRemplissage() {
  const presDuBout =
    liste.scrollLeft + liste.clientWidth >=
    liste.scrollWidth - MARGE_CHARGEMENT;
  if (presDuBout) chargerLot();
}

// Les flèches sont grisées quand on est tout à gauche
function majBoutonGauche() {
  boutonGauche.disabled = liste.scrollLeft <= 0;
}

// Renvoie la position (en px) de la carte visible en premier, à gauche
function indexVisible() {
  const cartes = liste.querySelectorAll("li");
  for (let i = 0; i < cartes.length; i++) {
    if (cartes[i].offsetLeft >= liste.scrollLeft - 1) return i;
  }
  return 0;
}

// Avance ou recule de 10 films d'un coup, en douceur
function avancerRapidement(direction) {
  const cartes = liste.querySelectorAll("li");
  if (cartes.length === 0) return;

  const nombreDeFilms = 10;
  const indexCible = Math.min(
    Math.max(indexVisible() + direction * nombreDeFilms, 0),
    cartes.length - 1,
  );

  cartes[indexCible].scrollIntoView({
    behavior: "smooth",
    block: "nearest",
    inline: "start",
  });
}

// Défilement continu tant que le pointeur reste sur la flèche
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

// Écouteurs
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

// Démarrage
majBoutonGauche();
chargerLot();
