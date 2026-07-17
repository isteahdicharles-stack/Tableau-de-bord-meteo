# Station Météo — Tableau de Bord Météo Dynamique

Projet réalisé dans le cadre du cours **LOG3500** (Devoir 2 — Option 2).

## Description

Application web permettant à l'utilisateur de rechercher une ville et d'afficher
ses conditions météorologiques actuelles (température, vitesse du vent, état
du ciel) grâce aux API **Open-Meteo Geocoding** et **Open-Meteo Forecast**.

## Fonctionnement

1. **Géocodage** — le nom de ville saisi est envoyé à l'API de géocodage
   Open-Meteo pour obtenir ses coordonnées (latitude / longitude).
2. **Prévisions** — ces coordonnées sont utilisées pour interroger l'API de
   prévisions Open-Meteo (`current_weather=true`) et récupérer les données en
   temps réel.
3. Les données sont injectées dans l'interface sous forme de tableau de bord
   (cadran de température, carte vitesse du vent, carte état du ciel).

## Structure du projet

```
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## Fonctionnalités techniques

- **HTML5 sémantique** : `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`.
- **Mise en page** : Flexbox et CSS Grid, design responsive (mobile / tablette
  / ordinateur) via Media Queries.
- **Indicateur de chargement** : spinner + texte « Chargement… » affiché
  pendant la requête réseau.
- **Accessibilité (a11y)** : si le champ de recherche est vide, l'attribut
  `aria-invalid="true"` est ajouté dynamiquement, un message d'erreur est
  inséré et relié via `aria-describedby`. L'état d'erreur se réinitialise dès
  que l'utilisateur saisit un caractère valide.
- **Asynchronisme** : `fetch()` avec `async` / `await` dans des blocs
  `try...catch...finally`.
- **Gestion des erreurs API** :
  - Aucun résultat / réponse HTTP non satisfaisante →
    « Aucun résultat trouvé pour cette recherche. Veuillez vérifier
    l'orthographe. »
  - Coupure réseau →
    « Connexion impossible. Veuillez vérifier votre accès à internet. »
- **Sécurité du DOM** : toutes les données provenant de l'API sont insérées
  via `textContent` — **aucune utilisation de `innerHTML`** pour éviter tout
  risque d'injection XSS.

## Validation W3C

Le document HTML et la feuille de style CSS ont été validés via :

- HTML : https://validator.w3.org/
- CSS : https://jigsaw.w3.org/css-validator/

(Voir le rapport PDF joint sur Moodle pour l'historique des erreurs initiales
et les captures d'écran de conformité finale.)

## Auteur

Dine — Devoir 2, LOG3500.
