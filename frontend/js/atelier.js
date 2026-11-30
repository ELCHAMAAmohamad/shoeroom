// js/atelier.js — page atelier.html : colorier la chaussure en direct, enregistrer, commander

// ===== 1. LES DONNÉES DE LA PAGE =====
const ZONES = [                                                   // les 6 parties de la chaussure (= data-zone du SVG)
  { code: "arriere", nom: "Arrière" },
  { code: "milieu",  nom: "Milieu" },
  { code: "avant",   nom: "Avant" },
  { code: "bout",    nom: "Bout" },
  { code: "semelle", nom: "Semelle" },
  { code: "lacets",  nom: "Lacets" },
];

// Couleurs de départ de chaque modèle (codes couleur) ; un modèle inconnu part en blanc
const DEPART = {
  1: { arriere: "#B5835A", milieu: "#FFFFFF", avant: "#FFFFFF", bout: "#B5835A", semelle: "#F2E8D5", lacets: "#FFFFFF" },
  2: { arriere: "#1F3A5F", milieu: "#FFFFFF", avant: "#FFFFFF", bout: "#FFFFFF", semelle: "#FFFFFF", lacets: "#FFFFFF" },
  3: { arriere: "#6D1F2F", milieu: "#6D1F2F", avant: "#6D1F2F", bout: "#F2E8D5", semelle: "#F2E8D5", lacets: "#F2E8D5" },
  7: { arriere: "#1C1C1C", milieu: "#2E5E4E", avant: "#A3B18A", bout: "#2E5E4E", semelle: "#D4A72C", lacets: "#1C1C1C" },
};

let modeles = [];                                                 // les modèles personnalisables (venus du serveur)
let couleurs = [];                                                // les couleurs disponibles (venues du serveur)
let modele = null;                                                // le modèle choisi
let zoneActive = "milieu";                                        // la partie qu'on est en train de colorier
const choix = {};                                                 // la couleur choisie pour chaque zone : { arriere: 3, … } (numéros)
let creationEnregistree = null;                                   // numéro de la création enregistrée (null si modifiée depuis)

const svg = document.getElementById("chaussure");                 // le dessin de la chaussure

// ===== 2. PETITES FONCTIONS =====
function formaterPrix(prix) {                                     // "89.00" -> "89,00 €"
  return Number(prix).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

function couleurParId(id) {                                       // 3 -> { id_col_ate: 3, nom_col_ate: "Camel", code_hex_col_ate: "#B5835A" }
  return couleurs.find((c) => c.id_col_ate === id);
}

function couleurParCode(code) {                                   // "#B5835A" -> la couleur Camel (ou Blanc si absente)
  return couleurs.find((c) => c.code_hex_col_ate.toUpperCase() === code.toUpperCase()) || couleurs[0];
}

// ===== 3. COLORIER UNE ZONE DU DESSIN =====
function colorier(zone, idCouleur) {
  const couleur = couleurParId(idCouleur);
  choix[zone] = idCouleur;                                        // on retient le choix
  svg.querySelectorAll(`[data-zone="${zone}"]`).forEach((el) => { // toutes les formes de cette zone
    if (zone === "lacets") el.setAttribute("stroke", couleur.code_hex_col_ate); // les lacets sont des traits
    else el.setAttribute("fill", couleur.code_hex_col_ate);       // les autres zones sont des surfaces
  });
  const pastille = document.querySelector(`#choix-zones [data-zone="${zone}"] .pastille`); // la pastille du bouton de la zone
  if (pastille) pastille.style.background = couleur.code_hex_col_ate;
  creationEnregistree = null;                                     // la paire a changé : il faudra la réenregistrer
  afficherRecap();
}

// ===== 4. CHOISIR LA ZONE ACTIVE =====
function choisirZone(zone) {
  zoneActive = zone;
  document.querySelectorAll("#choix-zones .zone-bouton").forEach((b) => { // le bouton de la zone choisie
    const actif = b.dataset.zone === zone;
    b.classList.toggle("actif", actif);
    b.setAttribute("aria-pressed", actif);
  });
  svg.querySelectorAll("[data-zone]").forEach((el) =>             // la zone choisie clignote sur le dessin
    el.classList.toggle("zone-active", el.dataset.zone === zone));
  marquerCouleurActive();
}

function marquerCouleurActive() {                                 // entoure, dans la palette, la couleur de la zone active
  document.querySelectorAll("#palette .teinte").forEach((b) => {
    const actif = Number(b.dataset.id) === choix[zoneActive];
    b.classList.toggle("actif", actif);
    b.setAttribute("aria-pressed", actif);
  });
  const couleur = couleurParId(choix[zoneActive]);
  const zone = ZONES.find((z) => z.code === zoneActive);
  document.getElementById("couleur-choisie").textContent = couleur ? "— " + zone.nom + " : " + couleur.nom_col_ate : "";
}

// ===== 5. CONSTRUIRE LES BOUTONS =====
function afficherZones() {                                        // 6 boutons : Arrière, Milieu, …
  const zoneBoutons = document.getElementById("choix-zones");
  ZONES.forEach((z) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "zone-bouton";
    bouton.dataset.zone = z.code;
    bouton.innerHTML = '<span class="pastille"></span>';           // petit rond de la couleur actuelle
    bouton.append(z.nom);                                         // le nom de la zone (texte)
    bouton.addEventListener("click", () => choisirZone(z.code));
    zoneBoutons.appendChild(bouton);
  });
}

function afficherPalette() {                                      // une pastille par couleur disponible
  const palette = document.getElementById("palette");
  couleurs.forEach((c) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "teinte";
    bouton.dataset.id = c.id_col_ate;
    bouton.style.background = c.code_hex_col_ate;                 // le rond prend la couleur
    bouton.title = c.nom_col_ate;                                 // le nom au survol
    bouton.setAttribute("aria-label", c.nom_col_ate);             // le nom pour les lecteurs d'écran
    bouton.addEventListener("click", () => {                      // clic : colorie la zone active
      colorier(zoneActive, c.id_col_ate);
      marquerCouleurActive();
    });
    palette.appendChild(bouton);
  });
}

function afficherModeles() {                                      // un bouton par modèle personnalisable
  const zone = document.getElementById("choix-modeles");
  modeles.forEach((m) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "puce";
    bouton.dataset.id = m.id_modele;
    bouton.textContent = m.nom_modele + " · " + formaterPrix(m.prix_modele); // « Runner 01 · 89,00 € »
    bouton.addEventListener("click", () => choisirModele(m.id_modele));
    zone.appendChild(bouton);
  });
}

// ===== 6. CHOISIR UN MODÈLE =====
function choisirModele(id) {
  modele = modeles.find((m) => m.id_modele === id) || modeles[0];
  document.querySelectorAll("#choix-modeles .puce").forEach((b) =>
    b.classList.toggle("actif", Number(b.dataset.id) === modele.id_modele));
  appliquerDepart();                                              // couleurs d'origine du modèle

  const selectSize = document.getElementById("crea-size");        // les pointures de CE modèle
  selectSize.innerHTML = "";
  modele.size_disponibles_modele.split(",").forEach((t) => {
    const option = document.createElement("option");
    option.value = t;
    option.textContent = t;
    selectSize.appendChild(option);
  });
  selectSize.value = selectSize.options[Math.floor(selectSize.options.length / 2)].value; // une pointure du milieu par défaut
  document.getElementById("crea-prix").textContent = formaterPrix(modele.prix_modele);
}

function appliquerDepart() {                                      // remet les couleurs d'origine du modèle
  const depart = DEPART[modele.id_modele] || {};
  ZONES.forEach((z) => colorier(z.code, couleurParCode(depart[z.code] || "#FFFFFF").id_col_ate));
  choisirZone(zoneActive);
}

// ===== 7. LE RÉCAPITULATIF SOUS LA CHAUSSURE =====
function afficherRecap() {
  const liste = document.getElementById("recap-zones");
  liste.innerHTML = "";
  ZONES.forEach((z) => {
    const couleur = couleurParId(choix[z.code]);
    if (!couleur) return;
    const li = document.createElement("li");
    li.innerHTML = '<span class="pastille"></span><strong></strong> ';
    li.querySelector(".pastille").style.background = couleur.code_hex_col_ate;
    li.querySelector("strong").textContent = z.nom;               // textContent = protection XSS
    li.append(couleur.nom_col_ate);
    liste.appendChild(li);
  });
}

// ===== 8. ENREGISTRER LA CRÉATION =====
async function enregistrer() {                                    // renvoie le numéro de la création (ou null)
  if (creationEnregistree) return creationEnregistree;            // déjà enregistrée et pas modifiée depuis
  const reponse = await fetch("/api/creations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + getJeton() }, // le jeton dit QUI crée
    body: JSON.stringify({
      nom: document.getElementById("crea-nom").value,
      idModele: modele.id_modele,
      size: document.getElementById("crea-size").value,
      couleurs: choix,                                            // { arriere: 3, milieu: 1, … }
    }),
  });
  const resultat = await reponse.json();
  if (reponse.status === 401) {                                   // jeton expiré
    afficherMessage(resultat.message + " Redirection…", "erreur");
    setTimeout(deconnexion, 1500);
    return null;
  }
  if (reponse.status !== 201) {                                   // refusé (400)
    afficherMessage(resultat.message, "erreur");
    return null;
  }
  creationEnregistree = resultat.id;
  return resultat.id;
}

async function boutonEnregistrer() {
  try {
    const id = await enregistrer();
    if (id) afficherMessage("Création n° " + id + " enregistrée.", "succes");
  } catch (erreur) {
    afficherMessage("Impossible de joindre le serveur.", "erreur");
  }
}

// ===== 9. COMMANDER =====
async function boutonCommander() {
  const adresse = document.getElementById("adresse").value.trim();
  if (adresse.length < 10) {                                      // retour immédiat (le serveur revérifie)
    afficherMessage("Indiquez une adresse de livraison complète.", "erreur");
    return;
  }
  const bouton = document.getElementById("bouton-commander");
  bouton.disabled = true;                                         // pas de double commande
  try {
    const idCrea = await enregistrer();                           // 1. on enregistre la création (si besoin)
    if (!idCrea) { bouton.disabled = false; return; }
    const reponse = await fetch("/api/commandes", {               // 2. on commande cette création
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + getJeton() },
      body: JSON.stringify({ idCrea, adresse }),                  // pas de prix : le serveur le prend dans la base
    });
    const resultat = await reponse.json();
    if (reponse.status === 201) {
      afficherMessage("Commande n° " + resultat.id + " enregistrée ! Votre paire va être fabriquée.", "succes");
    } else {
      afficherMessage(resultat.message, "erreur");
    }
  } catch (erreur) {
    afficherMessage("Impossible de joindre le serveur.", "erreur");
  }
  bouton.disabled = false;
}

// ===== 10. LES ACTIONS (visiteur ou membre) =====
function afficherActions() {
  const zone = document.getElementById("actions-atelier");
  if (!getUtilisateur()) {                                        // visiteur : il peut jouer, mais pas enregistrer
    zone.innerHTML = '<a href="connexion.html" class="bouton-principal">Se connecter pour enregistrer ou commander</a>';
    return;
  }
  zone.innerHTML = `
    <div class="champ">
      <label for="adresse">Adresse de livraison</label>
      <input type="text" id="adresse" placeholder="Numéro, rue, code postal, ville" maxlength="255">
    </div>
    <button class="bouton" id="bouton-commander">Commander</button>
    <button type="button" class="bouton-secondaire-clair" id="bouton-enregistrer">Enregistrer sans commander</button>
  `;
  document.getElementById("bouton-commander").addEventListener("click", boutonCommander);
  document.getElementById("bouton-enregistrer").addEventListener("click", boutonEnregistrer);
}

// ===== 11. CLIC DIRECTEMENT SUR LE DESSIN =====
svg.addEventListener("click", (evenement) => {
  const forme = evenement.target.closest("[data-zone]");          // la partie cliquée (ou rien)
  if (forme) choisirZone(forme.dataset.zone);
});

document.getElementById("reinitialiser").addEventListener("click", appliquerDepart);
document.getElementById("crea-size").addEventListener("change", () => { creationEnregistree = null; });
document.getElementById("crea-nom").addEventListener("input", () => { creationEnregistree = null; });

// ===== 12. AU CHARGEMENT DE LA PAGE =====
async function demarrer() {
  try {
    const [repModeles, repCouleurs] = await Promise.all([          // les 2 demandes en même temps
      fetch("/api/modeles?personnalisable=1"),
      fetch("/api/couleurs"),
    ]);
    if (!repModeles.ok || !repCouleurs.ok) throw new Error("Erreur serveur");
    modeles = await repModeles.json();
    couleurs = await repCouleurs.json();
    if (modeles.length === 0) throw new Error("Aucun modèle");

    afficherZones();
    afficherPalette();
    afficherModeles();
    afficherActions();
    const demande = Number(new URLSearchParams(window.location.search).get("modele")); // atelier.html?modele=3
    choisirModele(modeles.some((m) => m.id_modele === demande) ? demande : modeles[0].id_modele);
  } catch (erreur) {
    document.getElementById("couleur-choisie").textContent = "";
    afficherMessage("Impossible de charger l'Atelier. Le serveur est-il lancé ?", "erreur");
  }
}

demarrer();