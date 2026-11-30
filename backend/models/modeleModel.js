// models/modeleModel.js — requêtes SQL sur la table modeles
const pool = require("../db");                                    // la connexion à la base (db.js)

// Les modèles de la boutique, avec des filtres facultatifs (GET /api/modeles)
async function lister(filtres) {                                  // filtres = { marque, size, personnalisable }
  let sql = `
    SELECT mo.id_modele, mo.nom_modele, mo.photo_modele, mo.prix_modele,
           mo.size_disponibles_modele, mo.personnalisable_modele, mo.date_ajout_modele,
           ma.id_marque, ma.nom_marque
    FROM modeles mo
    JOIN marques ma ON ma.id_marque = mo.id_marque_modele
    WHERE 1 = 1`;                                                  // 1 = 1 est toujours vrai : on peut ajouter des AND ensuite
  const valeurs = [];                                             // les valeurs des "?"

  if (filtres.marque) {                                           // filtre marque (son numéro)
    sql += " AND ma.id_marque = ?";
    valeurs.push(filtres.marque);
  }
  if (filtres.size) {                                             // filtre pointure : est-elle dans la liste "38,39,40" ?
    sql += " AND FIND_IN_SET(?, mo.size_disponibles_modele)";     // FIND_IN_SET cherche une valeur dans un texte à virgules
    valeurs.push(filtres.size);
  }
  if (filtres.personnalisable === "1") {                          // seulement les modèles de l'Atelier
    sql += " AND mo.personnalisable_modele = 1";
  }

  sql += " ORDER BY mo.date_ajout_modele DESC";                   // les nouveautés en premier
  return pool.query(sql, valeurs);
}

// Un modèle précis, avec sa marque (GET /api/modeles/:id)
async function trouverParId(id) {
  const lignes = await pool.query(
    `SELECT mo.*, ma.nom_marque, ma.logo_marque
     FROM modeles mo
     JOIN marques ma ON ma.id_marque = mo.id_marque_modele
     WHERE mo.id_modele = ?`,
    [id]
  );
  return lignes[0];                                               // le modèle, ou undefined s'il n'existe pas
}

module.exports = { lister, trouverParId };                        // partagées avec le controller