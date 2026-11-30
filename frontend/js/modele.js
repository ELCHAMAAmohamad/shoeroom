// js/modele.js — page modele.html : détail d'un modèle de la boutique et commande

const messagePage = document.getElementById("message-page");      // « Chargement… » ou message d'erreur
const detail = document.getElementById("detail");                 // le bloc du détail (caché au départ)
const idModele = new URLSearchParams(window.location.search).get("id"); // modele.html?id=3 -> "3"

let modele = null;                                                // le modèle chargé
let pointureChoisie = null;                                       // la pointure cliquée (rien au départ)

// ===== 1. PETITES FONCTIONS =====
function formaterPrix(prix) {                                     // "89.00" -> "89,00 €"
  return Number(prix).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

function ecrire(id, texte) {                                      // écrit un texte dans l'élément qui a cet id
  document.getElementById(id).textContent = texte;                // textContent = protection XSS
}

// ===== 2. LES BOUTONS DES POINTURES =====
function afficherPointures() {
  const zone = document.getElementById("choix-pointures");
  modele.size_disponibles_modele.split(",").forEach((taille) => { // un bouton par pointure disponible
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "pointure";
    bouton.textContent = taille;
    bouton.setAttribute("aria-pressed", "false");                 // accessibilité : bouton non choisi
    bouton.addEventListener("click", () => {                      // clic sur une pointure
      zone.querySelectorAll(".pointure").forEach((b) => {         // désélectionne les autres
        b.classList.remove("actif");
        b.setAttribute("aria-pressed", "false");
      });
      bouton.classList.add("actif");                              // sélectionne celle-ci
      bouton.setAttribute("aria-pressed", "true");
      pointureChoisie = taille;
      const commander = document.getElementById("bouton-commander");
      if (commander) commander.disabled = false;                  // on peut maintenant commander
      const aide = document.getElementById("aide-commande");
      if (aide) aide.hidden = true;                               // l'aide « choisissez la pointure » ne sert plus
    });
    zone.appendChild(bouton);
  });
}

// ===== 3. LA ZONE DE COMMANDE (dépend de qui regarde) =====
function afficherZoneCommande() {
  const zone = document.getElementById("zone-commande");
  if (!getUtilisateur()) {                                        // visiteur : on l'invite à se connecter
    zone.innerHTML = '<a href="connexion.html" class="bouton-principal">Se connecter pour commander</a>';
    return;
  }
  zone.innerHTML = `
    <div class="champ">
      <label for="adresse">Adresse de livraison</label>
      <input type="text" id="adresse" placeholder="Numéro, rue, code postal, ville" maxlength="255">
    </div>
    <button class="bouton" id="bouton-commander" disabled></button>
    <p class="aide-commande" id="aide-commande">Choisissez d'abord votre pointure.</p>
    <p class="message" id="message"></p>
  `;
  ecrire("bouton-commander", "Commander — " + formaterPrix(modele.prix_modele)); // « Commander — 89,00 € »
  document.getElementById("bouton-commander").addEventListener("click", commander);
}

// ===== 4. COMMANDER =====
async function commander() {
  const adresse = document.getElementById("adresse").value.trim();
  if (!pointureChoisie) {                                         // ne devrait pas arriver (bouton désactivé)
    afficherMessage("Choisissez votre pointure.", "erreur");
    return;
  }
  if (adresse.length < 10) {                                      // retour immédiat (le serveur revérifie)
    afficherMessage("Indiquez une adresse de livraison complète.", "erreur");
    return;
  }

  const bouton = document.getElementById("bouton-commander");
  bouton.disabled = true;                                         // pas de double commande
  try {
    const reponse = await fetch("/api/commandes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",                       // on envoie du JSON
        Authorization: "Bearer " + getJeton(),                    // le jeton dit QUI commande
      },
      body: JSON.stringify({ idModele: modele.id_modele, size: pointureChoisie, adresse }), // pas de prix : le serveur le prend dans la base
    });
    const resultat = await reponse.json();

    if (reponse.status === 201) {                                 // commande enregistrée
      document.getElementById("zone-commande").innerHTML =
        '<p class="info-achat succes-achat" id="confirmation"></p>';
      ecrire("confirmation", "Commande n° " + resultat.id + " enregistrée : " + modele.nom_modele +
        ", pointure " + pointureChoisie + ", livrée au " + adresse + ".");
    } else if (reponse.status === 401) {                          // jeton absent ou expiré
      afficherMessage(resultat.message + " Redirection…", "erreur");
      setTimeout(deconnexion, 1500);
    } else {                                                      // 400 ou 404 : refusé par le serveur
      afficherMessage(resultat.message, "erreur");
      bouton.disabled = false;
    }
  } catch (erreur) {
    afficherMessage("Impossible de joindre le serveur.", "erreur");
    bouton.disabled = false;
  }
}

// ===== 5. CHARGER ET AFFICHER LE MODÈLE =====
async function chargerModele() {
  if (!idModele) {                                                // pas de ?id= dans l'adresse
    messagePage.textContent = "Aucun modèle choisi.";
    return;
  }
  try {
    const reponse = await fetch("/api/modeles/" + encodeURIComponent(idModele));
    if (reponse.status === 404) {
      messagePage.textContent = "Ce modèle n'existe pas ou n'est plus en vente.";
      return;
    }
    if (!reponse.ok) throw new Error("Erreur " + reponse.status);
    modele = await reponse.json();

    document.title = modele.nom_modele + " — ShoeRoom";           // titre de l'onglet
    ecrire("detail-marque", modele.nom_marque);
    ecrire("detail-nom", modele.nom_modele);
    ecrire("detail-prix", formaterPrix(modele.prix_modele));
    ecrire("detail-description", modele.description_modele || "");

    if (modele.logo_marque) {                                     // petit logo de la marque
      const logo = document.getElementById("logo-marque");
      logo.src = "/uploads/" + modele.logo_marque;
      logo.hidden = false;
    }
    const zonePhoto = document.getElementById("photo-principale"); // la grande photo
    if (modele.photo_modele) {
      const img = document.createElement("img");
      img.src = "/uploads/" + modele.photo_modele;
      img.alt = modele.nom_modele;
      zonePhoto.appendChild(img);
    } else {
      zonePhoto.textContent = "Pas de photo";
    }
    if (modele.personnalisable_modele) {                          // lien vers l'Atelier avec ce modèle
      const lien = document.getElementById("lien-atelier");
      lien.href = "atelier.html?modele=" + modele.id_modele;
      lien.hidden = false;
    }

    afficherPointures();
    afficherZoneCommande();
    messagePage.hidden = true;                                    // cache « Chargement… »
    detail.hidden = false;                                        // affiche le détail
  } catch (erreur) {
    messagePage.textContent = "Impossible de charger le modèle.";
  }
}

// ===== 6. AU CHARGEMENT DE LA PAGE =====
chargerModele();