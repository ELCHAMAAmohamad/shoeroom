// js/boutique.js — page boutique.html : marques, filtres et liste des modèles

const grille = document.getElementById("grille-modeles");         // la zone des cartes
const compteur = document.getElementById("compteur");             // le texte « 8 modèles »
const zoneMarques = document.getElementById("filtres-marques");   // les boutons des marques
const choixSize = document.getElementById("filtre-size");         // la liste déroulante des pointures
const casePerso = document.getElementById("filtre-perso");        // la case « Personnalisables seulement »

let marqueChoisie = "";                                           // "" = toutes les marques

// ===== 1. PETITES FONCTIONS =====
function formaterPrix(prix) {                                     // "89.00" -> "89,00 €"
  return Number(prix).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

function resumerTailles(texte) {                                  // "36,37,…,46" -> "Du 36 au 46"
  const tailles = texte.split(",");                               // découpe le texte en liste
  return "Du " + tailles[0] + " au " + tailles[tailles.length - 1]; // la 1re et la dernière
}

// ===== 2. LES POINTURES DE LA LISTE DÉROULANTE (36 à 46) =====
for (let p = 36; p <= 46; p++) {                                  // une option par pointure
  const option = document.createElement("option");
  option.value = p;                                               // la valeur envoyée au serveur
  option.textContent = p;                                         // le texte affiché
  choixSize.appendChild(option);
}

// ===== 3. LES BOUTONS DES MARQUES =====
async function chargerMarques() {
  try {
    const reponse = await fetch("/api/marques");                  // demande les marques au serveur
    if (!reponse.ok) throw new Error("Erreur " + reponse.status);
    const marques = await reponse.json();
    marques.forEach((m) => {                                      // un bouton par marque
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "puce";
      bouton.dataset.marque = m.id_marque;                        // data-marque="2" : le numéro de la marque
      bouton.textContent = m.nom_marque + " (" + m.nb_modeles + ")"; // « Maison Camel (3) »
      zoneMarques.appendChild(bouton);
    });
  } catch (erreur) {
    // sans les marques, la page reste utilisable avec « Toutes »
  }
}

zoneMarques.addEventListener("click", (evenement) => {            // un seul écouteur pour tous les boutons
  const bouton = evenement.target.closest(".puce");               // le bouton cliqué (ou rien)
  if (!bouton) return;
  zoneMarques.querySelectorAll(".puce").forEach((b) => b.classList.remove("actif")); // enlève l'ancien choix
  bouton.classList.add("actif");                                  // marque le nouveau choix
  marqueChoisie = bouton.dataset.marque;                          // "" ou le numéro de la marque
  chargerModeles();                                               // recharge la liste
});

choixSize.addEventListener("change", chargerModeles);             // nouvelle pointure -> recharge
casePerso.addEventListener("change", chargerModeles);             // case cochée/décochée -> recharge

// ===== 4. FABRIQUER UNE CARTE POUR UN MODÈLE =====
function creerCarte(modele) {
  const carte = document.createElement("a");                     // toute la carte est un lien
  carte.className = "carte-annonce";                              // même style que les annonces
  carte.href = "modele.html?id=" + modele.id_modele;              // clic -> page du modèle

  const zonePhoto = document.createElement("div");                // la photo
  zonePhoto.className = "carte-photo";
  if (modele.photo_modele) {
    const img = document.createElement("img");
    img.src = "/uploads/" + modele.photo_modele;
    img.alt = modele.nom_modele;
    zonePhoto.appendChild(img);
  } else {
    zonePhoto.textContent = "Pas de photo";
  }
  if (modele.personnalisable_modele) {                            // 1 = personnalisable dans l'Atelier
    const badge = document.createElement("span");
    badge.className = "badge badge-perso";
    badge.textContent = "Personnalisable";
    zonePhoto.appendChild(badge);
  }

  const infos = document.createElement("div");                    // les textes (textContent = protection XSS)
  infos.className = "carte-infos";
  const marque = document.createElement("p");
  marque.className = "carte-marque";
  marque.textContent = modele.nom_marque;
  const nom = document.createElement("h3");
  nom.textContent = modele.nom_modele;
  const tailles = document.createElement("p");
  tailles.className = "carte-details";
  tailles.textContent = resumerTailles(modele.size_disponibles_modele);
  const prix = document.createElement("p");
  prix.className = "carte-prix";
  prix.textContent = formaterPrix(modele.prix_modele);

  infos.append(marque, nom, tailles, prix);
  carte.append(zonePhoto, infos);
  return carte;
}

// ===== 5. DEMANDER ET AFFICHER LES MODÈLES =====
async function chargerModeles() {
  compteur.textContent = "Chargement…";
  const filtres = {};                                             // seulement les filtres choisis
  if (marqueChoisie) filtres.marque = marqueChoisie;
  if (choixSize.value) filtres.size = choixSize.value;
  if (casePerso.checked) filtres.personnalisable = "1";

  try {
    const reponse = await fetch("/api/modeles?" + new URLSearchParams(filtres)); // ex. /api/modeles?marque=2&size=42
    if (!reponse.ok) throw new Error("Erreur " + reponse.status);
    const modeles = await reponse.json();

    grille.innerHTML = "";                                        // vide l'ancienne liste
    if (modeles.length === 0) {
      compteur.textContent = "Aucun modèle ne correspond à votre choix.";
      return;
    }
    compteur.textContent = modeles.length + (modeles.length > 1 ? " modèles" : " modèle");
    modeles.forEach((m) => grille.appendChild(creerCarte(m)));    // une carte par modèle
  } catch (erreur) {
    compteur.textContent = "Impossible de charger les modèles.";
  }
}

// ===== 6. AU CHARGEMENT DE LA PAGE =====
chargerMarques();
chargerModeles();