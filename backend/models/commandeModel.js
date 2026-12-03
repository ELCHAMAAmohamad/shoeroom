// models/commandeModel.js — requêtes SQL sur la table commandes
const pool = require("../db");                                    // la connexion à la base (db.js)

// Enregistrer une commande (boutique ou création de l'Atelier)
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

// Toutes les commandes d'un membre, avec le modèle et (pour l'Atelier) le nom de la création
async function listerParUtilisateur(idUtil) {
  return pool.query(
    `SELECT c.id_cmd, c.type_cmd, c.size_cmd, c.prix_cmd, c.adresse_livraison_cmd,
            c.statut_cmd, c.date_cmd,
            m.id_modele, m.nom_modele, m.photo_modele,
            cr.nom_crea
     FROM commandes c
     JOIN modeles m ON m.id_modele = c.id_modele_cmd
     LEFT JOIN creations_atelier cr ON cr.id_crea = c.id_crea_cmd
     WHERE c.id_util_cmd = ?
     ORDER BY c.date_cmd DESC`,                                    // LEFT JOIN : une commande boutique n'a pas de création (NULL)
    [idUtil]
  );
}

module.exports = { creer, listerParUtilisateur };                 // partagées avec les controllers
