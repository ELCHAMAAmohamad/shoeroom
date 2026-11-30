// controllers/boutiqueController.js — logique de la boutique : marques, modèles, commander
const Marque = require("../models/marqueModel");                  // requêtes SQL des marques
const Modele = require("../models/modeleModel");                  // requêtes SQL des modèles
const Commande = require("../models/commandeModel");              // requêtes SQL des commandes
const Creation = require("../models/creationModel");              // requêtes SQL des créations de l'Atelier

// GET /api/marques  (public)
async function listerMarques(req, res) {
  try {
    res.json(await Marque.lister());                              // renvoie toutes les marques
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

// GET /api/modeles?marque=1&size=42  (public)
async function listerModeles(req, res) {
  try {
    const { marque, size, personnalisable } = req.query;          // les filtres écrits après le "?"
    res.json(await Modele.lister({ marque, size, personnalisable }));
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

// GET /api/modeles/:id  (public)
async function voirModele(req, res) {
  try {
    const modele = await Modele.trouverParId(req.params.id);      // le modèle demandé
    if (!modele) {
      return res.status(404).json({ message: "Modèle introuvable." });
    }
    res.json(modele);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

// POST /api/commandes  (protégée : il faut être connecté)
// Boutique : { idModele, size, adresse }   ·   Atelier : { idCrea, adresse }
async function commanderModele(req, res) {
  try {
    const { idModele, size, adresse, idCrea } = req.body || {};   // ce que la page envoie (JSON)
    let type = "boutique";                                        // par défaut : commande boutique
    let modele;
    let pointure = size;

    if (idCrea) {                                                 // --- commande d'une création de l'Atelier ---
      const crea = await Creation.trouverParId(idCrea);
      if (!crea) {
        return res.status(404).json({ message: "Création introuvable." });
      }
      if (crea.id_util_crea !== req.utilisateur.id) {             // on ne commande que SES créations
        return res.status(403).json({ message: "Cette création ne vous appartient pas." });
      }
      type = "atelier";
      modele = await Modele.trouverParId(crea.id_modele_crea);    // le modèle de base de la création
      pointure = crea.size_crea;                                  // la pointure enregistrée avec la création
    } else {                                                      // --- commande boutique ---
      if (!idModele || !size) {
        return res.status(400).json({ message: "Pointure et adresse de livraison sont obligatoires." });
      }
      modele = await Modele.trouverParId(idModele);
      if (!modele) {
        return res.status(404).json({ message: "Modèle introuvable." });
      }
    }

    const tailles = modele.size_disponibles_modele.split(",");    // "38,39,40" -> ["38", "39", "40"]
    if (!tailles.includes(String(Number(pointure)))) {            // Number("42.0") -> 42 -> "42"
      return res.status(400).json({ message: "Cette pointure n'est pas disponible pour ce modèle." });
    }
    if (!adresse || adresse.trim().length < 10) {                 // adresse vide ou trop courte
      return res.status(400).json({ message: "L'adresse de livraison est trop courte." });
    }

    const id = await Commande.creer({
      type,
      size: pointure,
      prix: modele.prix_modele,                                   // le prix vient de la BASE, jamais de la page
      adresse: adresse.trim(),
      idModele: modele.id_modele,
      idCrea: idCrea || null,                                     // NULL pour une commande boutique
      idUtil: req.utilisateur.id,                                 // le client vient du JETON
    });

    res.status(201).json({ message: "Commande enregistrée.", id }); // 201 = créée
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

module.exports = { listerMarques, listerModeles, voirModele, commanderModele };