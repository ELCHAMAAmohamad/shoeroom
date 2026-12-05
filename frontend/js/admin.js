// js/admin.js — page admin.html : maquette de l'administration (lecture des vraies données, actions pas encore branchées)

// ===== 1. PAGE RÉSERVÉE À L'ADMINISTRATEUR =====
const admin = getUtilisateur();                                   // vient de auth.js (null si pas connecté)
if (!admin || admin.role !== "admin") {                           // visiteur ou simple membre
  window.location.replace("index.html");                          // retour à l'accueil (le serveur protégera aussi les vraies actions)
}

// ===== 2. PETITES FONCTIONS =====
function formaterPrix(prix) {                                     // "89.00" -> "89,00 €"
  return Number(prix).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

function cellule(texte) {                                         // une case de tableau remplie avec du texte (textContent = protection XSS)
  const td = document.createElement("td");
  td.textContent = texte;
  return td;
}

function celluleActions(nom) {                                    // les boutons « Modifier » et « Supprimer » d'une ligne
  const td = document.createElement("td");
  td.className = "actions-ligne";
  const modifier = document.createElement("button");
  modifier.type = "button";
  modifier.className = "bouton-petit action-maquette";
  modifier.textContent = "Modifier";
  modifier.setAttribute("aria-label", "Modifier " + nom);         // le lecteur d'écran dit « Modifier Court Classic »
  const supprimer = document.createElement("button");
  supprimer.type = "button";
  supprimer.className = "bouton-petit bouton-petit-danger action-maquette";
  supprimer.textContent = "Supprimer";
  supprimer.setAttribute("aria-label", "Supprimer " + nom);
  td.append(modifier, supprimer);
  return td;
}

// ===== 3. LES MARQUES (vraies données, route publique déjà existante) =====
async function afficherMarques() {
  const liste = document.getElementById("liste-marques");
  const resume = document.getElementById("resume-marques");
  try {
    const marques = await (await fetch("/api/marques")).json();
    document.getElementById("nb-marques").textContent = "(" + marques.length + ")";
    resume.textContent = marques.length + " marques";
    const choixMarque = document.getElementById("a-marque");      // remplit aussi la liste du formulaire
    marques.forEach((m) => {
      const ligne = document.createElement("tr");
      ligne.append(cellule(m.nom_marque), cellule(m.description_marque || "—"), cellule(m.nb_modeles), celluleActions(m.nom_marque));
      liste.appendChild(ligne);
      const option = document.createElement("option");
      option.value = m.id_marque;
      option.textContent = m.nom_marque;
      choixMarque.appendChild(option);
    });
  } catch (erreur) {
    resume.textContent = "Impossible de charger les marques.";
  }
}

// ===== 4. LES MODÈLES (vraies données) =====
async function afficherModeles() {
  const liste = document.getElementById("liste-modeles");
  const resume = document.getElementById("resume-modeles");
  try {
    const modeles = await (await fetch("/api/modeles")).json();
    document.getElementById("nb-modeles").textContent = "(" + modeles.length + ")";
    resume.textContent = modeles.length + " modèles";
    modeles.forEach((m) => {
      const ligne = document.createElement("tr");
      const tdImage = document.createElement("td");               // petite image du modèle
      if (m.photo_modele) {
        const img = document.createElement("img");
        img.src = "/uploads/" + m.photo_modele;
        img.alt = m.nom_modele;
        img.className = "vignette";
        tdImage.appendChild(img);
      }
      const tailles = m.size_disponibles_modele.split(",");
      ligne.append(
        tdImage,
        cellule(m.nom_modele),
        cellule(m.nom_marque),
        cellule(formaterPrix(m.prix_modele)),
        cellule(tailles[0] + " à " + tailles[tailles.length - 1]),
        cellule(m.personnalisable_modele ? "Oui" : "Non"),         // écrit en toutes lettres (pas seulement une couleur)
        celluleActions(m.nom_modele)
      );
      liste.appendChild(ligne);
    });
  } catch (erreur) {
    resume.textContent = "Impossible de charger les modèles.";
  }
}

// ===== 5. LES ACTIONS DE LA MAQUETTE =====
// Un seul écouteur pour toute la page (délégation) : chaque bouton d'action affiche un message clair
document.querySelector("main").addEventListener("click", (e) => {
  if (!e.target.closest(".action-maquette")) return;              // ce n'est pas un bouton d'action
  montrerAvis("Maquette : cette action sera branchée au serveur dans une prochaine version.");
});

document.getElementById("form-modele").addEventListener("submit", (e) => {
  e.preventDefault();                                             // on n'envoie rien au serveur
  afficherMessage("Maquette : l'enregistrement sera branché au serveur dans une prochaine version.", "erreur"); // auth.js
});

function montrerAvis(texte) {                                     // petit message en bas de l'écran, qui disparaît seul
  let avis = document.getElementById("avis");
  if (!avis) {
    avis = document.createElement("p");
    avis.id = "avis";
    avis.className = "avis";
    avis.setAttribute("role", "status");                          // lu par les lecteurs d'écran
    document.body.appendChild(avis);
  }
  avis.textContent = texte;
  avis.classList.add("visible");
  clearTimeout(avis.minuteur);
  avis.minuteur = setTimeout(() => avis.classList.remove("visible"), 3000); // disparaît après 3 secondes
}

// ===== 6. LES ONGLETS =====
const ONGLETS = ["marques", "modeles", "commandes"];

function choisirOnglet(nom) {
  ONGLETS.forEach((n) => {
    const actif = n === nom;
    document.getElementById("onglet-" + n).classList.toggle("actif", actif);
    document.getElementById("onglet-" + n).setAttribute("aria-selected", actif);
    document.getElementById("panneau-" + n).hidden = !actif;
  });
}

ONGLETS.forEach((n) => document.getElementById("onglet-" + n).addEventListener("click", () => choisirOnglet(n)));

// ===== 7. AU CHARGEMENT DE LA PAGE =====
if (admin && admin.role === "admin") {
  afficherMarques();
  afficherModeles();
}
