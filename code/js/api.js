const API_KEY = import.meta.env.VITE_OMDB_KEY;
const BASE_URL = "https://www.omdbapi.com/";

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
