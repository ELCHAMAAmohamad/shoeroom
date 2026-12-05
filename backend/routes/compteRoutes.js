// routes/compteRoutes.js — adresses de « Mon compte »
const express = require("express");
const { mesAnnonces, mesAchats, mesCommandes } = require("../controllers/compteController"); // les 3 fonctions du controller
const { verifierConnexion } = require("../middlewares/authMiddleware"); // le vigile du jeton

const router = express.Router();                                  // branché dans server.js sur /api

router.get("/moi/annonces", verifierConnexion, mesAnnonces);      // GET /api/moi/annonces → vigile -> mes annonces
router.get("/moi/achats", verifierConnexion, mesAchats);          // GET /api/moi/achats → vigile -> mes achats
router.get("/moi/commandes", verifierConnexion, mesCommandes);    // GET /api/moi/commandes → vigile -> mes commandes

module.exports = router;                                          // récupéré par server.js : app.use("/api", compteRoutes)
