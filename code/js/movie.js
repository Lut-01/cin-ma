import { getFilmParId } from "./api.js";

const statut = document.querySelector("#statut");
const film = document.querySelector("#film");

const id = new URLSearchParams(window.location.search).get("id");

function valeurOuDefaut(valeur, defaut) {
  return !valeur || valeur === "N/A" ? defaut : valeur;
}

function afficherStatut(message, estErreur = false) {
  statut.textContent = message;
  statut.hidden = message === "";
  statut.classList.toggle("erreur", estErreur);
}

function formaterDate(texte) {
  if (!texte || texte === "N/A") {
    return "Non disponible";
  }
  const date = new Date(texte);
  if (Number.isNaN(date.getTime())) {
    return texte;
  }
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function afficherNotes(notes) {
  const liste = document.querySelector("#film-notes");
  liste.replaceChildren();

  if (!notes || notes.length === 0) {
    const item = document.createElement("li");
    item.textContent = "Aucune note disponible";
    liste.append(item);
    return;
  }

  notes.forEach((note) => {
    const item = document.createElement("li");
    item.textContent = `${note.Source} : ${note.Value}`;
    liste.append(item);
  });
}

function afficherAffiche(donnees) {
  const image = document.querySelector("#film-affiche");
  const absente = document.querySelector("#film-sans-affiche");

  if (!donnees.Poster || donnees.Poster === "N/A") {
    image.hidden = true;
    absente.hidden = false;
    return;
  }

  image.src = donnees.Poster;
  image.alt = `Affiche du film ${donnees.Title}`;

  // Si l'image ne charge pas, on affiche le message de remplacement
  image.addEventListener("error", () => {
    image.hidden = true;
    absente.hidden = false;
  });
}

function afficherFilm(donnees) {
  document.title = `${donnees.Title} – MovieStream`;
  document.querySelector("#film-titre").textContent = donnees.Title;

  document.querySelector("#film-meta").textContent = [
    donnees.Year,
    donnees.Runtime,
  ]
    .filter((v) => v && v !== "N/A")
    .join(" – ");

  document.querySelector("#film-resume").textContent = valeurOuDefaut(
    donnees.Plot,
    "Résumé non disponible.",
  );
  document.querySelector("#film-realisateur").textContent = valeurOuDefaut(
    donnees.Director,
    "Non renseigné",
  );
  document.querySelector("#film-genre").textContent = valeurOuDefaut(
    donnees.Genre,
    "Non renseigné",
  );
  document.querySelector("#film-acteurs").textContent = valeurOuDefaut(
    donnees.Actors,
    "Non renseignés",
  );
  document.querySelector("#film-dvd").textContent = formaterDate(donnees.DVD);

  afficherAffiche(donnees);
  afficherNotes(donnees.Ratings);

  film.hidden = false;
  afficherStatut("");
}

async function init() {
  if (!id) {
    afficherStatut(
      "Aucun film sélectionné. Retournez à l'accueil pour en choisir un.",
      true,
    );
    return;
  }

  try {
    afficherFilm(await getFilmParId(id));
  } catch (erreur) {
    afficherStatut(`Impossible de charger ce film. ${erreur.message}`, true);
  }
}

init();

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
