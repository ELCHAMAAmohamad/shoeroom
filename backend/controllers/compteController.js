// controllers/compteController.js — logique de « Mon compte » : mes annonces, mes achats, mes commandes
const Annonce = require("../models/annonceModel");                // requêtes SQL des annonces
const Achat = require("../models/achatModel");                    // requêtes SQL des achats
const Commande = require("../models/commandeModel");              // requêtes SQL des commandes

// GET /api/moi/annonces : mes annonces, en vente et vendues
async function mesAnnonces(req, res) {                            // req.utilisateur a été rempli par le vigile
  try {
    const annonces = await Annonce.listerParVendeur(req.utilisateur.id); // l'id vient du JETON, jamais de l'adresse
    res.json(annonces);                                           // renvoie la liste (vide si aucune annonce)
  } catch (erreur) {                                              // erreur imprévue
    console.error(erreur);                                        // affichée dans le terminal
    res.status(500).json({ message: "Erreur du serveur." });      // 500 = erreur du serveur
  }
}

// GET /api/moi/achats : ce que j'ai acheté
async function mesAchats(req, res) {
  try {
    const achats = await Achat.listerParAcheteur(req.utilisateur.id); // l'id vient du JETON
    res.json(achats);                                             // renvoie la liste (vide si aucun achat)
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

// GET /api/moi/commandes : mes commandes de la boutique et de l'Atelier
async function mesCommandes(req, res) {
  try {
    const commandes = await Commande.listerParUtilisateur(req.utilisateur.id); // l'id vient du JETON
    res.json(commandes);                                          // renvoie la liste (vide si aucune commande)
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

module.exports = { mesAnnonces, mesAchats, mesCommandes };        // partagées avec compteRoutes.js
