// models/creationModel.js — requêtes SQL sur la table creations_atelier
const pool = require("../db");                                    // la connexion à la base (db.js)

// Enregistrer une création (les 6 couleurs sont des numéros de couleurs_atelier)
async function creer(crea) {                                      // crea = { nom, couleurs: {arriere, milieu, avant, bout, semelle, lacets}, size, idModele, idUtil }
  const c = crea.couleurs;
  const resultat = await pool.query(
    `INSERT INTO creations_atelier
       (nom_crea, couleur_arriere_crea, couleur_milieu_crea, couleur_avant_crea,
        couleur_bout_crea, couleur_semelle_crea, couleur_lacets_crea,
        size_crea, id_modele_crea, id_util_crea)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,                       // 10 "?" = 10 valeurs ; la date se met toute seule
    [crea.nom, c.arriere, c.milieu, c.avant, c.bout, c.semelle, c.lacets,
     crea.size, crea.idModele, crea.idUtil]
  );
  return Number(resultat.insertId);                               // le numéro de la création
}

// Une création précise (pour la commander)
async function trouverParId(id) {
  const lignes = await pool.query("SELECT * FROM creations_atelier WHERE id_crea = ?", [id]);
  return lignes[0];                                               // la création, ou undefined
}

// Toutes les créations d'un membre, avec le modèle et le code des 6 couleurs (6 JOIN sur la même table)
async function listerParUtilisateur(idUtil) {
  return pool.query(
    `SELECT c.id_crea, c.nom_crea, c.size_crea, c.date_crea,
            m.id_modele, m.nom_modele, m.prix_modele,
            ca.code_hex_col_ate AS arriere, cm.code_hex_col_ate AS milieu,
            cv.code_hex_col_ate AS avant,   cb.code_hex_col_ate AS bout,
            cs.code_hex_col_ate AS semelle, cl.code_hex_col_ate AS lacets
     FROM creations_atelier c
     JOIN modeles m           ON m.id_modele   = c.id_modele_crea
     JOIN couleurs_atelier ca ON ca.id_col_ate = c.couleur_arriere_crea
     JOIN couleurs_atelier cm ON cm.id_col_ate = c.couleur_milieu_crea
     JOIN couleurs_atelier cv ON cv.id_col_ate = c.couleur_avant_crea
     JOIN couleurs_atelier cb ON cb.id_col_ate = c.couleur_bout_crea
     JOIN couleurs_atelier cs ON cs.id_col_ate = c.couleur_semelle_crea
     JOIN couleurs_atelier cl ON cl.id_col_ate = c.couleur_lacets_crea
     WHERE c.id_util_crea = ?
     ORDER BY c.date_crea DESC`,                                   // la même table 6 fois, avec 6 alias différents
    [idUtil]
  );
}

module.exports = { creer, trouverParId, listerParUtilisateur };   // partagées avec les controllers