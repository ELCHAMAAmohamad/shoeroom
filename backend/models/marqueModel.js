// models/marqueModel.js — requêtes SQL sur la table marques
const pool = require("../db");                                    // la connexion à la base (db.js)

// Toutes les marques, avec le nombre de modèles de chacune (pour les filtres de la boutique)
async function lister() {
  const lignes = await pool.query(
    `SELECT ma.id_marque, ma.nom_marque, ma.logo_marque, ma.description_marque,
            COUNT(mo.id_modele) AS nb_modeles
     FROM marques ma
     LEFT JOIN modeles mo ON mo.id_marque_modele = ma.id_marque
     GROUP BY ma.id_marque
     ORDER BY ma.nom_marque`                                       // LEFT JOIN : garde aussi une marque sans modèle (0)
  );
  return lignes.map((m) => ({ ...m, nb_modeles: Number(m.nb_modeles) })); // COUNT renvoie un BigInt : on le change en nombre normal
}

module.exports = { lister };                                      // partagée avec le controller