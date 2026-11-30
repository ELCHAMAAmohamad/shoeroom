// routes/boutiqueRoutes.js — adresses de la boutique
const express = require("express");
const { listerMarques, listerModeles, voirModele, commanderModele } = require("../controllers/boutiqueController");
const { verifierConnexion } = require("../middlewares/authMiddleware"); // le vigile du jeton

const router = express.Router();                                  // branché dans server.js sur /api

router.get("/marques", listerMarques);                            // GET /api/marques → toutes les marques (public)
router.get("/modeles", listerModeles);                            // GET /api/modeles → modèles + filtres (public)
router.get("/modeles/:id", voirModele);                           // GET /api/modeles/3 → un modèle (public)
router.post("/commandes", verifierConnexion, commanderModele);    // POST /api/commandes → vigile -> commander

module.exports = router;                                          // récupéré par server.js