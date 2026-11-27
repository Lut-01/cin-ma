const API_KEY = import.meta.env.VITE_OMDB_KEY;
const BASE_URL = "https://www.omdbapi.com/";

// Demande à OMDb les informations d'un film, à partir de son identifiant IMDb
export async function getFilmParId(imdbId) {
  const reponse = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${imdbId}`);

  if (!reponse.ok) {
    throw new Error("Problème de connexion à OMDb");
  }

  const donnees = await reponse.json();

  if (donnees.Response === "False") {
    throw new Error(donnees.Error);
  }

  return donnees;
}
// Cherche des films par mot-clé, une page à la fois (10 résultats par page)
export async function rechercherFilms(terme, page) {
  const adresse = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(terme)}&type=movie&page=${page}`;
  const reponse = await fetch(adresse);

  if (!reponse.ok) {
    throw new Error("Problème de connexion à OMDb");
  }

  const donnees = await reponse.json();

  if (donnees.Response === "False") {
    throw new Error(donnees.Error);
  }

  return donnees.Search;
}
