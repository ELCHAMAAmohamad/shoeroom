/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: shoeroom
-- ------------------------------------------------------
-- Server version	10.11.16-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `shoeroom`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `shoeroom` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;

USE `shoeroom`;

--
-- Table structure for table `achats`
--

DROP TABLE IF EXISTS `achats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `achats` (
  `id_achat` int(11) NOT NULL AUTO_INCREMENT,
  `date_achat` datetime NOT NULL DEFAULT current_timestamp(),
  `id_annonce_achat` int(11) NOT NULL,
  `id_acheteur_achat` int(11) NOT NULL,
  PRIMARY KEY (`id_achat`),
  UNIQUE KEY `id_annonce_achat` (`id_annonce_achat`),
  KEY `id_acheteur_achat` (`id_acheteur_achat`),
  CONSTRAINT `achats_ibfk_1` FOREIGN KEY (`id_annonce_achat`) REFERENCES `annonces` (`id_annonce`) ON DELETE CASCADE,
  CONSTRAINT `achats_ibfk_2` FOREIGN KEY (`id_acheteur_achat`) REFERENCES `utilisateurs` (`id_util`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `annonces`
--

DROP TABLE IF EXISTS `annonces`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `annonces` (
  `id_annonce` int(11) NOT NULL AUTO_INCREMENT,
  `titre_annonce` varchar(150) NOT NULL,
  `marque_annonce` varchar(100) NOT NULL,
  `size_annonce` decimal(3,1) NOT NULL,
  `prix_annonce` decimal(8,2) NOT NULL CHECK (`prix_annonce` >= 0),
  `etat_annonce` enum('neuves','occasion') NOT NULL,
  `description_annonce` text DEFAULT NULL,
  `statut_annonce` enum('en vente','vendue') NOT NULL DEFAULT 'en vente',
  `date_publication_annonce` datetime NOT NULL DEFAULT current_timestamp(),
  `id_vendeur_annonce` int(11) NOT NULL,
  PRIMARY KEY (`id_annonce`),
  KEY `id_vendeur_annonce` (`id_vendeur_annonce`),
  CONSTRAINT `annonces_ibfk_1` FOREIGN KEY (`id_vendeur_annonce`) REFERENCES `utilisateurs` (`id_util`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `commandes`
--

DROP TABLE IF EXISTS `commandes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `commandes` (
  `id_cmd` int(11) NOT NULL AUTO_INCREMENT,
  `type_cmd` enum('boutique','atelier') NOT NULL,
  `size_cmd` decimal(3,1) NOT NULL,
  `prix_cmd` decimal(8,2) NOT NULL,
  `adresse_livraison_cmd` varchar(255) NOT NULL,
  `statut_cmd` enum('reçue','en fabrication','envoyée') NOT NULL DEFAULT 'reçue',
  `date_cmd` datetime NOT NULL DEFAULT current_timestamp(),
  `id_modele_cmd` int(11) NOT NULL,
  `id_crea_cmd` int(11) DEFAULT NULL,
  `id_util_cmd` int(11) NOT NULL,
  PRIMARY KEY (`id_cmd`),
  KEY `id_modele_cmd` (`id_modele_cmd`),
  KEY `id_crea_cmd` (`id_crea_cmd`),
  KEY `id_util_cmd` (`id_util_cmd`),
  CONSTRAINT `commandes_ibfk_1` FOREIGN KEY (`id_modele_cmd`) REFERENCES `modeles` (`id_modele`),
  CONSTRAINT `commandes_ibfk_2` FOREIGN KEY (`id_crea_cmd`) REFERENCES `creations_atelier` (`id_crea`) ON DELETE SET NULL,
  CONSTRAINT `commandes_ibfk_3` FOREIGN KEY (`id_util_cmd`) REFERENCES `utilisateurs` (`id_util`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `couleurs_atelier`
--

DROP TABLE IF EXISTS `couleurs_atelier`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `couleurs_atelier` (
  `id_col_ate` int(11) NOT NULL AUTO_INCREMENT,
  `nom_col_ate` varchar(50) NOT NULL,
  `code_hex_col_ate` char(7) NOT NULL,
  `disponible_col_ate` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_col_ate`),
  UNIQUE KEY `nom_col_ate` (`nom_col_ate`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `creations_atelier`
--

DROP TABLE IF EXISTS `creations_atelier`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `creations_atelier` (
  `id_crea` int(11) NOT NULL AUTO_INCREMENT,
  `nom_crea` varchar(100) NOT NULL DEFAULT 'Ma création',
  `couleur_arriere_crea` int(11) NOT NULL,
  `couleur_milieu_crea` int(11) NOT NULL,
  `couleur_avant_crea` int(11) NOT NULL,
  `couleur_bout_crea` int(11) NOT NULL,
  `couleur_semelle_crea` int(11) NOT NULL,
  `couleur_lacets_crea` int(11) NOT NULL,
  `size_crea` decimal(3,1) NOT NULL,
  `date_crea` datetime NOT NULL DEFAULT current_timestamp(),
  `id_modele_crea` int(11) NOT NULL,
  `id_util_crea` int(11) NOT NULL,
  PRIMARY KEY (`id_crea`),
  KEY `couleur_arriere_crea` (`couleur_arriere_crea`),
  KEY `couleur_milieu_crea` (`couleur_milieu_crea`),
  KEY `couleur_avant_crea` (`couleur_avant_crea`),
  KEY `couleur_bout_crea` (`couleur_bout_crea`),
  KEY `couleur_semelle_crea` (`couleur_semelle_crea`),
  KEY `couleur_lacets_crea` (`couleur_lacets_crea`),
  KEY `id_modele_crea` (`id_modele_crea`),
  KEY `id_util_crea` (`id_util_crea`),
  CONSTRAINT `creations_atelier_ibfk_1` FOREIGN KEY (`couleur_arriere_crea`) REFERENCES `couleurs_atelier` (`id_col_ate`),
  CONSTRAINT `creations_atelier_ibfk_2` FOREIGN KEY (`couleur_milieu_crea`) REFERENCES `couleurs_atelier` (`id_col_ate`),
  CONSTRAINT `creations_atelier_ibfk_3` FOREIGN KEY (`couleur_avant_crea`) REFERENCES `couleurs_atelier` (`id_col_ate`),
  CONSTRAINT `creations_atelier_ibfk_4` FOREIGN KEY (`couleur_bout_crea`) REFERENCES `couleurs_atelier` (`id_col_ate`),
  CONSTRAINT `creations_atelier_ibfk_5` FOREIGN KEY (`couleur_semelle_crea`) REFERENCES `couleurs_atelier` (`id_col_ate`),
  CONSTRAINT `creations_atelier_ibfk_6` FOREIGN KEY (`couleur_lacets_crea`) REFERENCES `couleurs_atelier` (`id_col_ate`),
  CONSTRAINT `creations_atelier_ibfk_7` FOREIGN KEY (`id_modele_crea`) REFERENCES `modeles` (`id_modele`) ON DELETE CASCADE,
  CONSTRAINT `creations_atelier_ibfk_8` FOREIGN KEY (`id_util_crea`) REFERENCES `utilisateurs` (`id_util`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `favoris`
--

DROP TABLE IF EXISTS `favoris`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `favoris` (
  `id_util_fav` int(11) NOT NULL,
  `id_annonce_fav` int(11) NOT NULL,
  PRIMARY KEY (`id_util_fav`,`id_annonce_fav`),
  KEY `id_annonce_fav` (`id_annonce_fav`),
  CONSTRAINT `favoris_ibfk_1` FOREIGN KEY (`id_util_fav`) REFERENCES `utilisateurs` (`id_util`) ON DELETE CASCADE,
  CONSTRAINT `favoris_ibfk_2` FOREIGN KEY (`id_annonce_fav`) REFERENCES `annonces` (`id_annonce`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `marques`
--

DROP TABLE IF EXISTS `marques`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `marques` (
  `id_marque` int(11) NOT NULL AUTO_INCREMENT,
  `nom_marque` varchar(100) NOT NULL,
  `logo_marque` varchar(255) DEFAULT NULL,
  `description_marque` text DEFAULT NULL,
  PRIMARY KEY (`id_marque`),
  UNIQUE KEY `nom_marque` (`nom_marque`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `modeles`
--

DROP TABLE IF EXISTS `modeles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `modeles` (
  `id_modele` int(11) NOT NULL AUTO_INCREMENT,
  `nom_modele` varchar(150) NOT NULL,
  `description_modele` text DEFAULT NULL,
  `photo_modele` varchar(255) DEFAULT NULL,
  `prix_modele` decimal(8,2) NOT NULL CHECK (`prix_modele` >= 0),
  `size_disponibles_modele` varchar(100) NOT NULL,
  `personnalisable_modele` tinyint(1) NOT NULL DEFAULT 0,
  `date_ajout_modele` datetime NOT NULL DEFAULT current_timestamp(),
  `id_marque_modele` int(11) NOT NULL,
  PRIMARY KEY (`id_modele`),
  KEY `id_marque_modele` (`id_marque_modele`),
  CONSTRAINT `modeles_ibfk_1` FOREIGN KEY (`id_marque_modele`) REFERENCES `marques` (`id_marque`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `photos_annonces`
--

DROP TABLE IF EXISTS `photos_annonces`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `photos_annonces` (
  `id_photo` int(11) NOT NULL AUTO_INCREMENT,
  `chemin_photo` varchar(255) NOT NULL,
  `id_annonce_photo` int(11) NOT NULL,
  PRIMARY KEY (`id_photo`),
  KEY `id_annonce_photo` (`id_annonce_photo`),
  CONSTRAINT `photos_annonces_ibfk_1` FOREIGN KEY (`id_annonce_photo`) REFERENCES `annonces` (`id_annonce`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=67 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `utilisateurs`
--

DROP TABLE IF EXISTS `utilisateurs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `utilisateurs` (
  `id_util` int(11) NOT NULL AUTO_INCREMENT,
  `nom_util` varchar(100) NOT NULL,
  `prenom_util` varchar(100) NOT NULL,
  `email_util` varchar(150) NOT NULL,
  `mot_de_passe_util` varchar(255) NOT NULL,
  `role_util` enum('membre','admin') NOT NULL DEFAULT 'membre',
  `date_inscription_util` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_util`),
  UNIQUE KEY `email_util` (`email_util`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-02 15:01:38
