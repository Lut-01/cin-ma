🍿 MovieStream : La Queue-Lez-Yvelines

Mini-projet : un site web de cinéma pour le village de La Queue-Lez-Yvelines (78940) pour découvrir des films, en rechercher et consulter leur fiche, grâce à l'API OMDb.

Dépôt : https://github.com/Lut-01/cin-ma

Fonctionnalités du site:

Accueil : une sélection de films tendances et un carrousel « Autres films » chargé au fil du défilement
Recherche : résultats affichés pendant la saisie (à partir de 3 lettres), avec un bouton pour en charger davantage
Fiche film : affiche, année, durée, résumé, réalisateur, genre, acteurs, notes et date de Date de Sortie
Thème jour / nuit : bouton en forme d'enseigne de cinéma, choix conservé tant que l'onglet reste ouvert
Responsive : la mise en page s'adapte au mobile, à la tablette et à l'ordinateur
Accessibilité : attributs ARIA, contour de focus visible et messages de statut

Types de fichiers et technologies du site:

HTML5
CSS3 (variables, Flexbox, Grid, animations)
JavaScript (modules ES, fetch, async / await)
API OMDb

Aucune dépendance à installer.

Structure du projet,
Arborescence du site:
.
├── index.html # Page d'accueil
├── search.html # Recherche de films
├── movie.html # Détails d'un film (movie.html?id=tt...)
├── index.css # Styles de toutes les pages
├── img/ # Affiches et icônes
└── js/
├── api.js # Appels à l'API OMDb
├── config.js # Clé API
├── main.js # Logique de l'accueil
├── search.js # Logique de la recherche
└── movie.js # Logique de la fiche film

Lancer le projet
Cloner le dépôt :
bash
git clone https://github.com/Lut-01/cin-ma.git
cd cin-ma
Démarrer un serveur local. Ouvrir les fichiers par double-clic ne suffit pas, car les modules JavaScript sont bloqués en file://.
avec VS Code : extension Live Server, puis « Open with Live Server » sur index.html

Une connexion internet est nécessaire pour interroger OMDb.

Clé API

Normalement, une clé API est secrète et ne doit pas être envoyée sur GitHub. Dans le cadre de ce projet d'exemple, elle a été incluse volontairement dans js/config.js pour que le projet fonctionne dès le clonage.

Pour utiliser votre propre clé :

En demander une sur https://www.omdbapi.com/apikey.aspx
La remplacer dans js/config.js :
js
export const API_KEY = "votre_cle";

La clé gratuite est limitée à 1 000 requêtes par jour. Si les films ne se chargent plus, ce quota est peut-être atteint.

Il fau savoir que dans un site sans serveur la clé reste visible dans le navigateur (onglet « Réseau »), même si le fichier n'est pas sur GitHub. Pour la garder secrète il faudrait faire passer les requêtes par un serveur.

Limites connues:

Les informations renvoyées par OMDb (résumé, genre, etc.) sont en anglais
La recherche fonctionne mieux avec les titres originaux
Certains films n'ont pas d'affiche ou de date de Date de Sortie

Auteur:

Lut-01 et GarionDseg

Projet réalisé par Garion De Saint Etienne--Galès et Lucas Lalot--Pinard

Données fournies par OMDb.
