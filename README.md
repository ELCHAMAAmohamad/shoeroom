# ShoeRoom

**Application Web de chaussures en trois parties : des annonces entre membres, une boutique de marques maison et un Atelier pour colorier sa propre paire.**

Projet M1 — UE IHM 2D (UBO, Département d'Informatique), réalisé seul par **ELCHAMAA Mohamad**.
Version actuelle : **v3.0** (Boutique et Atelier).

![Boutique ShoeRoom](docs/captures/boutique.png)

---

## Sommaire

- [Les trois parties](#les-trois-parties)
- [Fonctionnalités](#fonctionnalités)
- [Captures d'écran](#captures-décran)
- [Technologies](#technologies)
- [Installation](#installation)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Architecture et dossiers](#architecture-et-dossiers)
- [Routes de l'API](#routes-de-lapi)
- [Tests](#tests)
- [Organisation Git](#organisation-git)
- [Sécurité](#sécurité)
- [Suite du projet](#suite-du-projet)

---

## Les trois parties

| Partie | Qui publie | Qui achète | Ce qu'on y fait |
| --- | --- | --- | --- |
| **Annonces** | Les membres | Les autres membres | Vendre et acheter des chaussures neuves ou d'occasion, avec photos |
| **Boutique** | L'administrateur | Les membres | Parcourir les modèles de 3 marques maison et les commander |
| **Atelier** | Le membre | Le membre | Colorier 6 zones d'une chaussure dessinée en SVG, enregistrer la création et la commander |

Regarder est public ; agir (vendre, acheter, commander) demande d'être connecté, et c'est toujours le serveur qui le vérifie.

## Fonctionnalités

- Inscription, connexion et déconnexion ; menu adapté au visiteur, au membre et à l'administrateur
- Liste des annonces avec filtres : marque, pointure, prix, état, mot-clé
- Détail d'une annonce avec galerie de photos
- Publication d'une annonce avec 1 à 10 photos (JPG ou PNG, 2 Mo maximum) et aperçu avant l'envoi
- Achat d'une annonce avec confirmation (une paire ne peut être vendue qu'une fois)
- Mon compte : mes annonces et mes achats
- Boutique : 3 marques, 8 modèles, filtres par marque, pointure et modèles personnalisables
- Fiche d'un modèle : choix de la pointure et commande avec adresse de livraison
- Atelier : choix du modèle, de la partie (arrière, milieu, avant, bout, semelle, lacets) et de la couleur, aperçu en direct, enregistrement et commande
- Pages responsives (ordinateur, tablette, téléphone)
- Mon compte : mes annonces, mes achats, mes commandes et mes créations (commander une création depuis son compte)
- Modifier et supprimer son annonce (réservé au vendeur, tant qu'elle n'est pas vendue)
- Page d'administration : marques et modèles en lecture, actions en maquette d'interface
- Accessibilité : contrastes WCAG AA (≥ 4,5:1) et contour visible à la navigation au clavier
## Captures d'écran

| Boutique | Atelier |
| --- | --- |
| ![Boutique](docs/captures/boutique.png) | ![Atelier](docs/captures/atelier.png) |

| Détail d'une annonce | Accueil d'un membre connecté |
| --- | --- |
| ![Annonce](docs/captures/annonce-detail.jpg) | ![Accueil](docs/captures/accueil.png) |

## Technologies

| Côté | Technologies |
| --- | --- |
| Navigateur | HTML, CSS et JavaScript, sans framework ni bibliothèque |
| Serveur | Node.js, Express 5 |
| Base de données | MariaDB (XAMPP), gérée avec phpMyAdmin |
| Bibliothèques | `mariadb`, `bcryptjs`, `jsonwebtoken`, `multer`, `dotenv`, `cors`, `nodemon` |
| Outils | VS Code, extension REST Client, Git et GitHub |

## Installation

Il faut avoir installé **XAMPP**, **Node.js** et **Git**.

1. **Récupérer le code**

   ```bash
   git clone https://github.com/ELCHAMAAmohamad/shoeroom.git
   cd shoeroom
   ```

2. **Créer la base de données**

   - Démarrer **MySQL** dans XAMPP, puis ouvrir phpMyAdmin.
   - Onglet **Importer** : importer `database/schema.sql` (il crée la base `shoeroom` et ses 10 tables).
   - Sélectionner la base `shoeroom`, puis importer `database/donnees_demo.sql`.

3. **Copier les images de démonstration**

   ```bash
   copy database\demo-uploads\* backend\uploads\
   ```

4. **Créer le fichier de configuration**

   ```bash
   copy backend\.env.example backend\.env
   ```

   Ouvrir `backend/.env` et remplacer `JWT_SECRET` par une longue phrase secrète. Avec XAMPP, `DB_PASSWORD` reste vide.

5. **Installer et lancer le serveur**

   ```bash
   cd backend
   npm install
   npm start
   ```

   (`npm run dev` relance le serveur automatiquement à chaque modification.)

6. **Vérifier et ouvrir le site**

   - http://localhost:3000/api/test doit afficher `"nombre_tables": 10`.
   - Le site est sur **http://localhost:3000**.

## Comptes de démonstration

Tous les comptes ont le mot de passe **`123456`** (enregistré chiffré avec bcrypt).

| Rôle | Email |
| --- | --- |
| Administrateur | `admin@shoeroom.fr` |
| Membre | `sara@exemple.fr` |
| Membre | `mohamad@exemple.fr` |
| Membre | `lucas@exemple.fr` |

Les données de démonstration contiennent 7 comptes, 12 annonces (dont 3 vendues), 3 marques, 8 modèles et 14 couleurs pour l'Atelier.

## Architecture et dossiers

Le projet sépare l'interface (Vue), la logique (Contrôleur) et les données (Modèle) :

```
Navigateur (HTML, CSS, JS)  --fetch + jeton-->  Serveur Express  --requêtes SQL ?-->  MariaDB
                            <-----JSON--------                   <-----lignes-------
```

```
shoeroom/
├── frontend/                 la Vue : 10 pages HTML
│   ├── css/style.css         toute l'apparence
│   └── js/                   un fichier par page + auth.js (commun)
├── backend/                  le serveur
│   ├── server.js             point d'entrée
│   ├── db.js                 connexion à MariaDB (pool)
│   ├── routes/               adresse → fonction
│   ├── middlewares/          vigile du jeton, réception des photos
│   ├── controllers/          vérifier, décider, répondre
│   ├── models/               requêtes SQL préparées
│   ├── uploads/              photos envoyées (pas sur Git)
│   └── .env.example          modèle de configuration
├── database/                 schema.sql, donnees_demo.sql, demo-uploads/
├── docs/                     documents du projet
└── tests/                    requêtes .http (REST Client)
```

## Routes de l'API

🔒 = jeton de connexion obligatoire (`Authorization: Bearer <jeton>`)

| Méthode | Adresse | Rôle |
| --- | --- | --- |
| POST | `/api/inscription` | Créer un compte |
| POST | `/api/connexion` | Se connecter, recevoir un jeton |
| GET | `/api/moi` 🔒 | Vérifier le jeton |
| GET | `/api/annonces` | Annonces en vente (filtres : `marque`, `size`, `prixMin`, `prixMax`, `etat`, `q`) |
| GET | `/api/annonces/:id` | Détail d'une annonce et ses photos |
| POST | `/api/annonces` 🔒 | Publier une annonce avec photos |
| POST | `/api/annonces/:id/acheter` 🔒 | Acheter une annonce |
| GET | `/api/moi/annonces` 🔒 | Mes annonces |
| GET | `/api/moi/achats` 🔒 | Mes achats |
| GET | `/api/marques` | Les marques et leur nombre de modèles |
| GET | `/api/modeles` | Les modèles (filtres : `marque`, `size`, `personnalisable`) |
| GET | `/api/modeles/:id` | Détail d'un modèle |
| POST | `/api/commandes` 🔒 | Commander un modèle ou une création de l'Atelier |
| GET | `/api/couleurs` | Les couleurs de l'Atelier |
| POST | `/api/creations` 🔒 | Enregistrer une création |
| GET | `/api/moi/creations` 🔒 | Mes créations |
| GET | `/api/test` | Vérifier que le serveur parle à la base |

## Tests

L'API est testée avant chaque page avec l'extension **REST Client** de VS Code : ouvrir un fichier du dossier `tests/` et cliquer sur **Send Request** au-dessus de chaque requête.

- `tests/auth.http` : inscription, connexion, jeton
- `tests/annonces.http` : liste, filtres, détail, publication, achat
- `tests/compte.http` : mes annonces, mes achats

## Organisation Git

| Branche | Rôle |
| --- | --- |
| `main` | Versions stables, publiées en releases (v1.0, v2.0) |
| `develop` | Branche de travail, reçoit chaque Pull Request |
| `feature/...` | Une branche par fonctionnalité |
| `fix/...`, `docs/...`, `style/...`, `chore/...` | Corrections, commentaires, présentation, nettoyage |

Chaque tâche suit la même routine : branche depuis `develop`, commits courts préfixés (`feat:`, `fix:`, `docs:`…), test sur le site, Pull Request vers `develop`, puis fusion dans `main` pour chaque version.

## Sécurité

- Mots de passe chiffrés avec **bcrypt**, jamais stockés en clair
- Jeton **JWT** signé (identifiant et rôle, valable 8 heures), vérifié par un middleware sur chaque route protégée
- Le vendeur, l'acheteur, le client et les prix sont lus dans le jeton ou la base, jamais envoyés par la page
- Requêtes SQL **préparées** (`?`) contre l'injection SQL
- Données affichées avec `textContent` contre le XSS
- Achat dans une **transaction** : une paire ne peut pas être vendue deux fois
- Le fichier `.env` (secrets) n'est jamais envoyé sur Git

## Suite du projet

- [x] Mon compte : mes commandes et mes créations
- [x] Modifier et supprimer son annonce
- [x] Contrastes et focus clavier (WCAG AA)
- [ ] Brancher les actions de la page d'administration (ajouter, modifier, supprimer marques et modèles ; liste de toutes les commandes)

---

Projet réalisé dans le cadre de l'UE IHM 2D — Master 1, UBO, 2026.
