// js/mon-compte.js — page mon-compte.html : mes annonces, mes achats, mes commandes et mes créations

// ===== 1. PAGE RÉSERVÉE AUX MEMBRES CONNECTÉS =====
const moi = getUtilisateur();                                    // vient de auth.js (null si pas connecté)
if (!moi) {                                                       // personne de connecté ?
  window.location.replace("connexion.html");                     // pas connecté : on va à la connexion
}

// ===== 2. PETITES FONCTIONS DE FORMATAGE =====
function formaterPrix(prix) {                                    // "50.00" -> "50,00 €"
  return Number(prix).toLocaleString("fr-FR", { style: "currency", currency: "EUR" }); // "50.00" -> "50,00 €"
}

function formaterDate(date) {                                    // date SQL -> "18 novembre 2026"
  return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); // date SQL -> « 18 novembre 2026 »
}

// ===== 3. FABRIQUER UNE CARTE (même style que la liste des annonces) =====
function creerCarte(annonce, badgeTexte, badgeClasse, details) {  // même carte que la liste, avec un badge et une ligne au choix
  const carte = document.createElement("a");                     // toute la carte est un lien
  carte.className = "carte-annonce";                              // style de carte (style.css)
  carte.href = "annonce_detail.html?id=" + annonce.id_annonce;   // clic -> page de détail

  const zonePhoto = document.createElement("div");               // la photo (ou « Pas de photo »)
  zonePhoto.className = "carte-photo";                            // style de la zone photo
  if (annonce.photo) {                                            // l'annonce a une photo ?
    const img = document.createElement("img");                    // crée une image
    img.src = "/uploads/" + annonce.photo;                        // les photos sont servies par /uploads
    img.alt = annonce.titre_annonce;                              // texte alternatif (accessibilité)
    zonePhoto.appendChild(img);                                   // place l'image
  } else {                                                        // pas de photo :
    zonePhoto.textContent = "Pas de photo";                       // on écrit un texte à la place
  }

  const badge = document.createElement("span");                  // « En vente », « Vendue » ou « Achetée »
  badge.className = "badge " + badgeClasse;                       // badge-neuves (vert), badge-vendue (noir) ou badge-achetee (camel)
  badge.textContent = badgeTexte;                                 // « En vente », « Vendue » ou « Achetée »
  zonePhoto.appendChild(badge);                                   // place le badge sur la photo

  const infos = document.createElement("div");                   // les textes (textContent = protection XSS)
  infos.className = "carte-infos";                                // style de la zone texte
  const marque = document.createElement("p");                     // paragraphe pour la marque
  marque.className = "carte-marque";                              // style : petites majuscules camel
  marque.textContent = annonce.marque_annonce;                    // écrit la marque
  const titre = document.createElement("h3");                     // titre de la carte
  titre.textContent = annonce.titre_annonce;                      // écrit le titre
  const ligne = document.createElement("p");                      // paragraphe pour la ligne de détails
  ligne.className = "carte-details";                              // style : texte gris
  ligne.textContent = details;                                    // « Pointure 42 · publiée le … » ou « Achetée le … »
  const prix = document.createElement("p");                       // paragraphe pour le prix
  prix.className = "carte-prix";                                  // style : gros et gras
  prix.textContent = formaterPrix(annonce.prix_annonce);          // « 50,00 € »

  infos.append(marque, titre, ligne, prix);                       // ajoute les 4 textes
  carte.append(zonePhoto, infos);                                 // assemble la carte
  return carte;                                                   // renvoie la carte terminée
}

// ===== 4. DEMANDER UNE LISTE AU SERVEUR (avec le jeton) =====
async function chargerListe(adresse) {                            // une seule fonction pour les 2 listes
  const reponse = await fetch(adresse, {                          // envoie la demande au serveur…
    headers: { Authorization: "Bearer " + getJeton() },          // le jeton dit au serveur QUI je suis
  });
  if (reponse.status === 401) {                                  // jeton expiré : on repart de zéro
    deconnexion();                                                // efface la session (auth.js)
    throw new Error("Session expirée");                           // arrête la suite (va dans catch)
  }
  if (!reponse.ok) throw new Error("Erreur " + reponse.status);   // autre erreur (500…)
  return reponse.json();                                          // renvoie la liste en JSON
}

// ===== 5. MES ANNONCES =====
async function afficherMesAnnonces() {                            // remplit l'onglet « Mes annonces »
  const grille = document.getElementById("grille-mes-annonces");  // la grille des cartes
  const resume = document.getElementById("resume-annonces");      // le texte « 1 en vente · 1 vendue(s) »
  try {                                                           // essaie…
    const annonces = await chargerListe("/api/moi/annonces");     // demande mes annonces au serveur
    document.getElementById("nb-annonces").textContent = "(" + annonces.length + ")"; // le nombre dans l'onglet : (2)

    if (annonces.length === 0) {                                 // aucune annonce : on invite à vendre
      resume.textContent = "Vous n'avez pas encore publié d'annonce."; // message quand la liste est vide
      return;                                                     // on s'arrête
    }
    const enVente = annonces.filter((a) => a.statut_annonce === "en vente").length; // compte les annonces en vente
    resume.textContent = enVente + " en vente · " + (annonces.length - enVente) + " vendue(s)"; // « 1 en vente · 1 vendue(s) »

    annonces.forEach((a) => {                                    // une carte par annonce
      const vendue = a.statut_annonce === "vendue";               // true si l'annonce est vendue
      const details = "Pointure " + Number(a.size_annonce).toLocaleString("fr-FR") + " · publiée le " + formaterDate(a.date_publication_annonce); // « Pointure 42 · publiée le 18 novembre 2026 »
      grille.appendChild(creerCarte(a, vendue ? "Vendue" : "En vente", vendue ? "badge-vendue" : "badge-neuves", details)); // ajoute la carte avec le bon badge
    });
  } catch (erreur) {                                              // …si ça échoue
    resume.textContent = "Impossible de charger vos annonces.";   // message clair
  }
}

// ===== 6. MES ACHATS =====
async function afficherMesAchats() {                              // remplit l'onglet « Mes achats »
  const grille = document.getElementById("grille-mes-achats");    // la grille des cartes
  const resume = document.getElementById("resume-achats");        // le texte « 1 achat »
  try {                                                           // essaie…
    const achats = await chargerListe("/api/moi/achats");         // demande mes achats au serveur
    document.getElementById("nb-achats").textContent = "(" + achats.length + ")"; // le nombre dans l'onglet : (1)

    if (achats.length === 0) {                                   // aucun achat
      resume.textContent = "Vous n'avez encore rien acheté.";     // message quand la liste est vide
      return;                                                     // on s'arrête
    }
    resume.textContent = achats.length + (achats.length > 1 ? " achats" : " achat"); // « 1 achat » ou « 3 achats »

    achats.forEach((a) => {                                      // une carte par achat
      const details = "Achetée le " + formaterDate(a.date_achat) + " · vendue par " + a.vendeur; // « Achetée le … · vendue par … »
      grille.appendChild(creerCarte(a, "Achetée", "badge-achetee", details)); // ajoute la carte avec le badge « Achetée »
    });
  } catch (erreur) {                                              // …si ça échoue
    resume.textContent = "Impossible de charger vos achats.";     // message clair
  }
}

// ===== 7. MES COMMANDES (boutique et Atelier) =====
function creerCarteCommande(cmd) {                                // une carte par commande
  const carte = document.createElement("a");                     // toute la carte est un lien…
  carte.className = "carte-annonce";
  carte.href = "modele.html?id=" + cmd.id_modele;                // …vers la fiche du modèle commandé

  const zonePhoto = document.createElement("div");               // la photo du modèle
  zonePhoto.className = "carte-photo";
  if (cmd.photo_modele) {
    const img = document.createElement("img");
    img.src = "/uploads/" + cmd.photo_modele;                     // même image que dans la boutique
    img.alt = cmd.nom_modele;                                     // texte alternatif (accessibilité)
    zonePhoto.appendChild(img);
  }
  const badge = document.createElement("span");                  // « Boutique » ou « Atelier »
  const atelier = cmd.type_cmd === "atelier";                     // true si c'est une création de l'Atelier
  badge.className = "badge " + (atelier ? "badge-achetee" : "badge-occasion"); // camel pour l'Atelier, blanc pour la boutique
  badge.textContent = atelier ? "Atelier" : "Boutique";
  zonePhoto.appendChild(badge);

  const infos = document.createElement("div");                   // les textes (textContent = protection XSS)
  infos.className = "carte-infos";
  const numero = document.createElement("p");
  numero.className = "carte-marque";
  numero.textContent = "Commande n° " + cmd.id_cmd;               // « Commande n° 6 »
  const titre = document.createElement("h3");
  titre.textContent = atelier && cmd.nom_crea ? cmd.nom_crea + " (" + cmd.nom_modele + ")" : cmd.nom_modele; // le nom de la création, ou du modèle
  const ligne = document.createElement("p");
  ligne.className = "carte-details";
  ligne.textContent = "Pointure " + Number(cmd.size_cmd).toLocaleString("fr-FR") + " · le " + formaterDate(cmd.date_cmd) + " · " + cmd.statut_cmd; // « Pointure 42 · le 30 novembre 2026 · reçue »
  const adresse = document.createElement("p");
  adresse.className = "carte-details";
  adresse.textContent = "Livraison : " + cmd.adresse_livraison_cmd;
  const prix = document.createElement("p");
  prix.className = "carte-prix";
  prix.textContent = formaterPrix(cmd.prix_cmd);                   // le prix payé (enregistré au moment de la commande)

  infos.append(numero, titre, ligne, adresse, prix);
  carte.append(zonePhoto, infos);
  return carte;
}

async function afficherMesCommandes() {                           // remplit l'onglet « Mes commandes »
  const grille = document.getElementById("grille-mes-commandes");
  const resume = document.getElementById("resume-commandes");
  grille.textContent = "";                                        // vide la grille (utile quand on recharge après une commande)
  try {
    const commandes = await chargerListe("/api/moi/commandes");   // demande mes commandes au serveur
    document.getElementById("nb-commandes").textContent = "(" + commandes.length + ")";
    if (commandes.length === 0) {                                // aucune commande
      resume.textContent = "Vous n'avez encore rien commandé.";
      return;
    }
    resume.textContent = commandes.length + (commandes.length > 1 ? " commandes" : " commande"); // « 1 commande » ou « 3 commandes »
    commandes.forEach((c) => grille.appendChild(creerCarteCommande(c))); // une carte par commande
  } catch (erreur) {
    resume.textContent = "Impossible de charger vos commandes.";
  }
}

// ===== 8. MES CRÉATIONS (petite chaussure dessinée avec ses 6 couleurs) =====
function dessinerMiniChaussure(crea) {                            // renvoie un petit dessin SVG colorié
  const ns = "http://www.w3.org/2000/svg";                        // les éléments SVG se créent avec leur « espace de noms »
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 200 90");
  svg.setAttribute("class", "mini-chaussure");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Chaussure coloriée : " + crea.nom_crea); // lu par les lecteurs d'écran

  const formes = [                                                 // [zone, dessin, couleur]
    ["arriere", "M14 70 V42 Q14 30 30 30 H52 V70 Z", crea.arriere],
    ["milieu", "M52 70 V30 Q80 24 102 36 L112 70 Z", crea.milieu],
    ["avant", "M112 70 L102 36 Q132 46 160 54 L166 70 Z", crea.avant],
    ["bout", "M166 70 L160 54 Q184 60 190 70 Z", crea.bout],
    ["semelle", "M10 70 H192 Q196 80 186 82 H16 Q6 80 10 70 Z", crea.semelle],
  ];
  formes.forEach(([zone, d, couleur]) => {                        // une surface par zone
    const forme = document.createElementNS(ns, "path");
    forme.setAttribute("d", d);
    forme.setAttribute("fill", couleur);                          // le code couleur choisi dans l'Atelier
    forme.setAttribute("stroke", "#1C1C1C");
    forme.setAttribute("stroke-width", "0.6");
    svg.appendChild(forme);
  });
  const lacets = document.createElementNS(ns, "path");            // les lacets sont des traits
  lacets.setAttribute("d", "M62 34 L76 27 M74 40 L88 33 M86 46 L100 39");
  lacets.setAttribute("stroke", crea.lacets);
  lacets.setAttribute("stroke-width", "4");
  lacets.setAttribute("stroke-linecap", "round");
  svg.appendChild(lacets);
  return svg;
}

async function commanderCreation(crea, zone) {                    // envoie la commande d'une création
  const adresse = zone.querySelector("input").value.trim();
  const message = zone.querySelector(".message");
  if (adresse.length < 10) {                                     // retour immédiat (le serveur revérifie)
    message.className = "message erreur";
    message.textContent = "Indiquez une adresse de livraison complète.";
    return;
  }
  const bouton = zone.querySelector("button");
  bouton.disabled = true;                                         // pas de double commande
  try {
    const reponse = await fetch("/api/commandes", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + getJeton() }, // le jeton dit QUI commande
      body: JSON.stringify({ idCrea: crea.id_crea, adresse }),    // pas de prix : le serveur le lit dans la base
    });
    const resultat = await reponse.json();
    if (reponse.status === 201) {                                // commande enregistrée
      message.className = "message succes";
      message.textContent = "Commande n° " + resultat.id + " enregistrée.";
      zone.querySelector("input").disabled = true;
      afficherMesCommandes();                                     // met à jour l'onglet « Mes commandes »
    } else {                                                      // refusée (adresse, pointure…) ou session expirée
      message.className = "message erreur";
      message.textContent = resultat.message;
      bouton.disabled = false;
    }
  } catch (erreur) {
    message.className = "message erreur";
    message.textContent = "Le serveur ne répond pas.";
    bouton.disabled = false;
  }
}

function creerCarteCreation(crea) {                               // une carte par création (ce n'est pas un lien : elle contient un formulaire)
  const carte = document.createElement("div");
  carte.className = "carte-annonce";

  const zonePhoto = document.createElement("div");
  zonePhoto.className = "carte-photo";
  zonePhoto.appendChild(dessinerMiniChaussure(crea));            // le petit dessin colorié

  const infos = document.createElement("div");
  infos.className = "carte-infos";
  const modele = document.createElement("p");
  modele.className = "carte-marque";
  modele.textContent = crea.nom_modele;                           // le modèle de départ
  const titre = document.createElement("h3");
  titre.textContent = crea.nom_crea;                              // le nom donné par le membre
  const ligne = document.createElement("p");
  ligne.className = "carte-details";
  ligne.textContent = "Pointure " + Number(crea.size_crea).toLocaleString("fr-FR") + " · créée le " + formaterDate(crea.date_crea);
  const prix = document.createElement("p");
  prix.className = "carte-prix";
  prix.textContent = formaterPrix(crea.prix_modele);

  const ouvrir = document.createElement("button");               // « Commander » : montre le champ adresse
  ouvrir.type = "button";
  ouvrir.className = "bouton";
  ouvrir.textContent = "Commander";

  const zone = document.createElement("div");                    // le petit formulaire, caché au départ
  zone.className = "champ commande-creation";                      // « champ » : même style que les autres formulaires
  zone.hidden = true;
  const etiquette = document.createElement("label");
  etiquette.textContent = "Adresse de livraison";
  etiquette.htmlFor = "adresse-crea-" + crea.id_crea;             // relie l'étiquette au champ (accessibilité)
  const champ = document.createElement("input");
  champ.type = "text";
  champ.id = "adresse-crea-" + crea.id_crea;
  champ.maxLength = 255;
  champ.placeholder = "Numéro, rue, code postal, ville";
  const confirmer = document.createElement("button");
  confirmer.type = "button";
  confirmer.className = "bouton";
  confirmer.textContent = "Confirmer la commande";
  const message = document.createElement("p");
  message.className = "message";
  zone.append(etiquette, champ, confirmer, message);

  ouvrir.addEventListener("click", () => {                        // 1er clic : on montre le formulaire
    zone.hidden = false;
    ouvrir.hidden = true;
    champ.focus();                                                // le curseur va directement dans le champ
  });
  confirmer.addEventListener("click", () => commanderCreation(crea, zone)); // 2e clic : on envoie

  infos.append(modele, titre, ligne, prix, ouvrir, zone);
  carte.append(zonePhoto, infos);
  return carte;
}

async function afficherMesCreations() {                           // remplit l'onglet « Mes créations »
  const grille = document.getElementById("grille-mes-creations");
  const resume = document.getElementById("resume-creations");
  try {
    const creations = await chargerListe("/api/moi/creations");   // route déjà faite pour l'Atelier
    document.getElementById("nb-creations").textContent = "(" + creations.length + ")";
    if (creations.length === 0) {
      resume.textContent = "Vous n'avez pas encore de création.";
      return;
    }
    resume.textContent = creations.length + (creations.length > 1 ? " créations" : " création");
    creations.forEach((c) => grille.appendChild(creerCarteCreation(c)));
  } catch (erreur) {
    resume.textContent = "Impossible de charger vos créations.";
  }
}

// ===== 9. LES ONGLETS =====
const ONGLETS = ["annonces", "achats", "commandes", "creations"]; // les 4 onglets de la page

function choisirOnglet(nom) {                                    // nom = "annonces", "achats", "commandes" ou "creations"
  ONGLETS.forEach((n) => {                                        // pour chacun des 4 onglets…
    const actif = n === nom;                                      // true pour l'onglet cliqué
    document.getElementById("onglet-" + n).classList.toggle("actif", actif);   // style de l'onglet choisi
    document.getElementById("onglet-" + n).setAttribute("aria-selected", actif); // accessibilité
    document.getElementById("panneau-" + n).hidden = !actif;     // montre une partie, cache l'autre
  });
}

ONGLETS.forEach((n) => {                                          // un clic sur un onglet l'affiche
  document.getElementById("onglet-" + n).addEventListener("click", () => choisirOnglet(n));
});

// ===== 10. AU CHARGEMENT DE LA PAGE =====
if (moi) {                                                        // seulement si quelqu'un est connecté
  document.getElementById("infos-compte").textContent = moi.prenom + " " + moi.nom + " · " + moi.email; // textContent = protection XSS
  afficherMesAnnonces();                                          // charge l'onglet 1
  afficherMesAchats();                                            // charge l'onglet 2
  afficherMesCommandes();                                         // charge l'onglet 3
  afficherMesCreations();                                         // charge l'onglet 4
}