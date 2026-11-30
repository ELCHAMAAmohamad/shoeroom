// models/couleurModel.js — requêtes SQL sur la table couleurs_atelier
const pool = require("../db");                                    // la connexion à la base (db.js)

// Les couleurs proposées dans l'Atelier (seulement celles qui sont disponibles)
async function listerDisponibles() {
  return pool.query(
    `SELECT id_col_ate, nom_col_ate, code_hex_col_ate
     FROM couleurs_atelier
     WHERE disponible_col_ate = 1
     ORDER BY id_col_ate`                                          // une couleur retirée (disponible = 0) n'apparaît pas
  );
}

// Combien de ces couleurs existent ET sont disponibles ? (pour vérifier une création)
async function compterDisponibles(ids) {                          // ids = [3, 1, 1, 3, 4, 1]
  const differents = [...new Set(ids)];                           // enlève les doublons : [3, 1, 4]
  const lignes = await pool.query(
    `SELECT COUNT(*) AS nb FROM couleurs_atelier
     WHERE disponible_col_ate = 1 AND id_col_ate IN (?)`,          // IN (?) avec un tableau : la bibliothèque écrit IN (3, 1, 4)
    [differents]
  );
  return { trouvees: Number(lignes[0].nb), attendues: differents.length }; // Number : COUNT renvoie un BigInt
}

module.exports = { listerDisponibles, compterDisponibles };       // partagées avec le controller