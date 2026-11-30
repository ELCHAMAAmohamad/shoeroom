// controllers/atelierController.js — logique de l'Atelier : couleurs et créations
const Couleur = require("../models/couleurModel");                // requêtes SQL des couleurs
const Creation = require("../models/creationModel");              // requêtes SQL des créations
const Modele = require("../models/modeleModel");                  // requêtes SQL des modèles

const ZONES = ["arriere", "milieu", "avant", "bout", "semelle", "lacets"]; // les 6 zones de la chaussure

// GET /api/couleurs  (public)
async function listerCouleurs(req, res) {
  try {
    res.json(await Couleur.listerDisponibles());
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

// POST /api/creations  (protégée : il faut être connecté)
async function enregistrerCreation(req, res) {
  try {
    const { nom, idModele, size, couleurs } = req.body || {};     // ce que la page envoie (JSON)

    if (!idModele || !size || !couleurs) {                        // 1. champs obligatoires
      return res.status(400).json({ message: "Modèle, pointure et couleurs sont obligatoires." });
    }
    if (!ZONES.every((z) => couleurs[z])) {                       // 2. une couleur pour CHAQUE zone
      return res.status(400).json({ message: "Choisissez une couleur pour les 6 zones." });
    }
    const modele = await Modele.trouverParId(idModele);           // 3. le modèle existe et est personnalisable ?
    if (!modele || !modele.personnalisable_modele) {
      return res.status(400).json({ message: "Ce modèle ne peut pas être personnalisé." });
    }
    const tailles = modele.size_disponibles_modele.split(",");    // 4. la pointure est proposée ?
    if (!tailles.includes(String(Number(size)))) {                // Number("42.0") -> 42 -> "42"
      return res.status(400).json({ message: "Cette pointure n'est pas disponible pour ce modèle." });
    }
    const verif = await Couleur.compterDisponibles(ZONES.map((z) => couleurs[z])); // 5. les couleurs existent ?
    if (verif.trouvees !== verif.attendues) {
      return res.status(400).json({ message: "Une des couleurs choisies n'est pas disponible." });
    }

    const id = await Creation.creer({
      nom: (nom || "").trim() || "Ma création",                   // nom par défaut si vide
      couleurs,
      size,
      idModele: modele.id_modele,
      idUtil: req.utilisateur.id,                                 // le créateur vient du JETON
    });
    res.status(201).json({ message: "Création enregistrée.", id });
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

// GET /api/moi/creations  (protégée)
async function mesCreations(req, res) {
  try {
    res.json(await Creation.listerParUtilisateur(req.utilisateur.id)); // l'id vient du jeton
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur." });
  }
}

module.exports = { listerCouleurs, enregistrerCreation, mesCreations };