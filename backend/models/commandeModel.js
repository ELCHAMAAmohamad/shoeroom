// models/commandeModel.js — requêtes SQL sur la table commandes
const pool = require("../db");                                    // la connexion à la base (db.js)

// Enregistrer une commande (boutique maintenant, atelier plus tard)
async function creer(commande) {                                  // commande = { type, size, prix, adresse, idModele, idCrea, idUtil }
  const resultat = await pool.query(
    `INSERT INTO commandes
       (type_cmd, size_cmd, prix_cmd, adresse_livraison_cmd, id_modele_cmd, id_crea_cmd, id_util_cmd)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,                                // statut (« reçue ») et date : la base les remplit
    [commande.type, commande.size, commande.prix, commande.adresse,
     commande.idModele, commande.idCrea || null, commande.idUtil] // idCrea : NULL pour une commande boutique
  );
  return Number(resultat.insertId);                               // le numéro de la commande
}

module.exports = { creer };                                       // partagée avec le controller