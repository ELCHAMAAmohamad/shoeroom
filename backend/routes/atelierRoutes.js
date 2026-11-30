// routes/atelierRoutes.js — adresses de l'Atelier
const express = require("express");
const { listerCouleurs, enregistrerCreation, mesCreations } = require("../controllers/atelierController");
const { verifierConnexion } = require("../middlewares/authMiddleware"); // le vigile du jeton

const router = express.Router();                                  // branché dans server.js sur /api

router.get("/couleurs", listerCouleurs);                          // GET /api/couleurs → les couleurs disponibles (public)
router.post("/creations", verifierConnexion, enregistrerCreation); // POST /api/creations → vigile -> enregistrer
router.get("/moi/creations", verifierConnexion, mesCreations);    // GET /api/moi/creations → vigile -> mes créations

module.exports = router;                                          // récupéré par server.js