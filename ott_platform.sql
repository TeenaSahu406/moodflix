-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: localhost    Database: ott_platform
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `active_viewers`
--

DROP TABLE IF EXISTS `active_viewers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `active_viewers` (
  `viewer_id` int NOT NULL AUTO_INCREMENT,
  `session_id` int NOT NULL,
  `profile_id` int NOT NULL,
  `joined_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  `left_at` datetime DEFAULT NULL,
  PRIMARY KEY (`viewer_id`),
  KEY `fk_av_sess` (`session_id`),
  KEY `fk_av_prof` (`profile_id`),
  CONSTRAINT `fk_av_prof` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`profile_id`),
  CONSTRAINT `fk_av_sess` FOREIGN KEY (`session_id`) REFERENCES `sessions` (`session_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `active_viewers`
--

LOCK TABLES `active_viewers` WRITE;
/*!40000 ALTER TABLE `active_viewers` DISABLE KEYS */;
INSERT INTO `active_viewers` VALUES (1,1,1,'2024-03-10 20:00:00','2024-03-10 23:02:00'),(2,1,2,'2024-03-10 20:05:00','2024-03-10 23:02:00'),(3,1,3,'2024-03-10 20:10:00','2024-03-10 22:30:00'),(4,2,1,'2024-03-25 21:00:00','2024-03-25 23:49:00'),(5,2,8,'2024-03-25 21:05:00','2024-03-25 23:49:00'),(6,3,2,'2024-04-01 19:00:00','2024-04-01 21:50:00'),(7,3,4,'2024-04-01 19:10:00','2024-04-01 21:50:00'),(8,4,5,'2024-04-15 21:00:00','2024-04-15 23:32:00'),(9,4,7,'2024-04-15 21:05:00','2024-04-15 23:32:00'),(10,5,4,'2024-04-20 20:00:00','2024-04-20 22:28:00'),(11,5,10,'2024-04-20 20:10:00','2024-04-20 22:28:00');
/*!40000 ALTER TABLE `active_viewers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `actors`
--

DROP TABLE IF EXISTS `actors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `actors` (
  `actor_id` int NOT NULL AUTO_INCREMENT,
  `actor_name` varchar(100) NOT NULL,
  `nationality` varchar(50) DEFAULT NULL,
  `birth_year` int DEFAULT NULL,
  PRIMARY KEY (`actor_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `actors`
--

LOCK TABLES `actors` WRITE;
/*!40000 ALTER TABLE `actors` DISABLE KEYS */;
INSERT INTO `actors` VALUES (1,'Ram Charan','Indian',1985),(2,'Jr. NTR','Indian',1983),(3,'Leonardo DiCaprio','American',1974),(4,'Nawazuddin Siddiqui','Indian',1974),(5,'Prabhas','Indian',1979),(6,'Christian Bale','British',1974),(7,'Aamir Khan','Indian',1965),(8,'Saif Ali Khan','Indian',1970),(9,'Timothee Chalamet','American',1995),(10,'Rishab Shetty','Indian',1983);
/*!40000 ALTER TABLE `actors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `content`
--

DROP TABLE IF EXISTS `content`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `content` (
  `content_id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `content_type` enum('Movie','Series','Documentary','Short') NOT NULL,
  `release_year` int DEFAULT NULL,
  `language` varchar(50) DEFAULT NULL,
  `duration_mins` int DEFAULT NULL,
  `director_id` int DEFAULT NULL,
  `genre_id` int DEFAULT NULL,
  `maturity_rating` varchar(10) DEFAULT 'U',
  `description` text,
  `poster_path` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`content_id`),
  KEY `fk_content_director` (`director_id`),
  KEY `fk_content_genre` (`genre_id`),
  CONSTRAINT `fk_content_director` FOREIGN KEY (`director_id`) REFERENCES `directors` (`director_id`),
  CONSTRAINT `fk_content_genre` FOREIGN KEY (`genre_id`) REFERENCES `genres` (`genre_id`),
  CONSTRAINT `chk_year` CHECK ((`release_year` between 1900 and 2100))
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `content`
--

LOCK TABLES `content` WRITE;
/*!40000 ALTER TABLE `content` DISABLE KEYS */;
INSERT INTO `content` VALUES (1,'RRR','Movie',2022,'Telugu',182,1,1,'UA','Epic action set in pre-independence India','/posters/rrr.jpeg'),(2,'Inception','Movie',2010,'English',148,2,8,'UA','A thief who enters dreams to plant an idea','/posters/inception.jpeg'),(3,'Dil Se','Movie',1998,'Hindi',163,3,5,'U','A love story against terrorism backdrop','/posters/dilse.jpeg'),(4,'Gangs of Wasseypur','Series',2012,'Hindi',160,5,10,'A','Crime saga from coal mines of Wasseypur','/posters/gangsofwasseypur.jpeg'),(5,'Baahubali','Movie',2015,'Telugu',159,1,1,'UA','Epic fantasy about a legendary warrior','/posters/baahubali.jpeg'),(6,'Dark Knight','Movie',2008,'English',152,2,4,'UA','Batman faces the Joker in Gotham','/posters/darkknight.jpeg'),(7,'3 Idiots','Movie',2009,'Hindi',170,3,2,'U','Three friends navigate engineering college','/posters/3idiots.jpeg'),(8,'Sacred Games','Series',2018,'Hindi',45,5,10,'A','Mumbai cop unravels criminal conspiracy','/posters/sacredgames.jpeg'),(9,'Interstellar','Movie',2014,'English',169,2,8,'UA','Astronauts travel through a wormhole','/posters/interstellar.jpeg'),(10,'Mirzapur','Series',2018,'Hindi',50,5,10,'A','Crime drama from Purvanchal','/posters/mirzapur.jpeg'),(11,'Animal','Movie',2023,'Hindi',201,5,3,'A','A son seeks revenge for his father','/posters/animal.jpeg'),(12,'Dune','Movie',2021,'English',155,6,8,'UA','A noble family on a desert planet','/posters/dune.jpeg'),(13,'Paan Singh Tomar','Movie',2012,'Hindi',136,5,3,'UA','Athlete turned dacoit story','/posters/paansinghtomar.jpeg'),(14,'Kantara','Movie',2022,'Kannada',148,1,3,'UA','Conflict between officials and tribals','/posters/kantara.jpeg'),(15,'Taare Zameen Par','Movie',2007,'Hindi',165,3,3,'U','Story of a dyslexic child and his teacher','/posters/taarezameenpar.jpeg');
/*!40000 ALTER TABLE `content` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `content_actors`
--

DROP TABLE IF EXISTS `content_actors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `content_actors` (
  `content_id` int NOT NULL,
  `actor_id` int NOT NULL,
  `role_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`content_id`,`actor_id`),
  KEY `fk_ca_actor` (`actor_id`),
  CONSTRAINT `fk_ca_actor` FOREIGN KEY (`actor_id`) REFERENCES `actors` (`actor_id`),
  CONSTRAINT `fk_ca_content` FOREIGN KEY (`content_id`) REFERENCES `content` (`content_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `content_actors`
--

LOCK TABLES `content_actors` WRITE;
/*!40000 ALTER TABLE `content_actors` DISABLE KEYS */;
INSERT INTO `content_actors` VALUES (1,1,'Alluri Sitarama Raju'),(1,2,'Komaram Bheem'),(2,3,'Dom Cobb'),(4,4,'Shahid Khan'),(5,5,'Baahubali'),(6,6,'Bruce Wayne'),(7,7,'Rancho'),(8,8,'Sartaj Singh'),(12,9,'Paul Atreides'),(14,10,'Shiva');
/*!40000 ALTER TABLE `content_actors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `directors`
--

DROP TABLE IF EXISTS `directors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `directors` (
  `director_id` int NOT NULL AUTO_INCREMENT,
  `director_name` varchar(100) NOT NULL,
  `nationality` varchar(50) DEFAULT NULL,
  `birth_year` int DEFAULT NULL,
  PRIMARY KEY (`director_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `directors`
--

LOCK TABLES `directors` WRITE;
/*!40000 ALTER TABLE `directors` DISABLE KEYS */;
INSERT INTO `directors` VALUES (1,'S.S. Rajamouli','Indian',1973),(2,'Christopher Nolan','British',1970),(3,'Mani Ratnam','Indian',1956),(4,'Martin Scorsese','American',1942),(5,'Anurag Kashyap','Indian',1972),(6,'Denis Villeneuve','Canadian',1967),(7,'Ridley Scott','British',1937),(8,'Shankar','Indian',1963),(9,'James Cameron','Canadian',1954),(10,'Zack Snyder','American',1966);
/*!40000 ALTER TABLE `directors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `episodes`
--

DROP TABLE IF EXISTS `episodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `episodes` (
  `episode_id` int NOT NULL AUTO_INCREMENT,
  `season_id` int NOT NULL,
  `episode_number` int NOT NULL,
  `title` varchar(200) DEFAULT NULL,
  `duration_mins` int DEFAULT NULL,
  PRIMARY KEY (`episode_id`),
  KEY `fk_ep_seas` (`season_id`),
  CONSTRAINT `fk_ep_seas` FOREIGN KEY (`season_id`) REFERENCES `seasons` (`season_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `episodes`
--

LOCK TABLES `episodes` WRITE;
/*!40000 ALTER TABLE `episodes` DISABLE KEYS */;
INSERT INTO `episodes` VALUES (1,1,1,'Ramdhir Singh',43),(2,1,2,'Shahid Khan',50),(3,1,3,'The Mines',47),(4,2,1,'Faizal Khan',55),(5,2,2,'The Legacy',48),(6,3,1,'Sartaj Singh',52),(7,3,2,'Ganesh Gaitonde',48),(8,4,1,'Mata Rani',54),(9,4,2,'Gaitonde Returns',50),(10,5,1,'Lalita',55),(11,5,2,'Guddu',60),(12,5,3,'Ramakant',58);
/*!40000 ALTER TABLE `episodes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `genres`
--

DROP TABLE IF EXISTS `genres`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `genres` (
  `genre_id` int NOT NULL AUTO_INCREMENT,
  `genre_name` varchar(50) NOT NULL,
  `description` text,
  PRIMARY KEY (`genre_id`),
  UNIQUE KEY `genre_name` (`genre_name`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `genres`
--

LOCK TABLES `genres` WRITE;
/*!40000 ALTER TABLE `genres` DISABLE KEYS */;
INSERT INTO `genres` VALUES (1,'Action','High energy stunts, fights and adventure'),(2,'Comedy','Humorous and light-hearted content'),(3,'Drama','Emotional and character-driven stories'),(4,'Thriller','Suspense and psychological tension'),(5,'Romance','Love stories and relationships'),(6,'Horror','Scary and supernatural content'),(7,'Documentary','Non-fiction informational content'),(8,'Sci-Fi','Science fiction and futuristic stories'),(9,'Animation','Animated content for all ages'),(10,'Crime','Criminal investigations and heists');
/*!40000 ALTER TABLE `genres` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `group_members`
--

DROP TABLE IF EXISTS `group_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `group_members` (
  `member_id` int NOT NULL AUTO_INCREMENT,
  `group_id` int NOT NULL,
  `user_id` int NOT NULL,
  `joined_on` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`member_id`),
  UNIQUE KEY `uq_group_member` (`group_id`,`user_id`),
  KEY `fk_gm_user` (`user_id`),
  CONSTRAINT `fk_gm_group` FOREIGN KEY (`group_id`) REFERENCES `groups_` (`group_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_gm_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `group_members`
--

LOCK TABLES `group_members` WRITE;
/*!40000 ALTER TABLE `group_members` DISABLE KEYS */;
INSERT INTO `group_members` VALUES (1,1,1,'2024-03-01 10:00:00'),(2,1,2,'2024-03-02 11:00:00'),(3,1,3,'2024-03-03 12:00:00'),(4,1,8,'2024-03-04 13:00:00'),(5,2,2,'2024-03-15 11:00:00'),(6,2,4,'2024-03-16 12:00:00'),(7,2,6,'2024-03-17 13:00:00'),(8,3,5,'2024-₀4-₀1 ₀9:₀₀:₀₀'),(1₀,3,9,'2₀₂₄-₀₄-₀₃ ₁₁:₀₀:₀₀'),(₁₁,4,4,'2₀₂₄-₀₄-₁₀ ₁₂:₀₀:₀₀'),(₁₂,4,₁₀,'2₀₂₄-₀₄-₁₁ ₁₃:₀₀:₀₀'),(₁₃,5,3,'₂₀₂₆-₀₃-₁₈ ₀₆:₄₂:55'),(₁₄,6,3,'₂₀₂₆-₀₄-₁₃ ₁₄:₁₆:38'),(₁₅,7,3,'₂₀₂₆-₀₄-₁₃ ₁₄:₁₉:26'),(₁₆,8,4,'₂₀₂₆-₀₄-₂₁ ₁₄:48:11'),(₁₇,8,5,'₂ött_platform.sql
+++ /d:/moodflix/ott_platform.sql
@@ -99,1 +99,1 @@
-) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_０９００_ai_ci;
+) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

---
UNLOCK TABLES;

--
-- Table structure for table `groups_`
--

DROP TABLE IF EXISTS `groups_`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `groups_` (
  `group_id` int NOT NULL AUTO_INCREMENT,
  `group_name` varchar(100) NOT NULL,
  `created_by` int NOT NULL,
  `created_on` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`group_id`),
  KEY `fk_group_creator` (`created_by`),
  CONSTRAINT `fk_group_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `groups_`
--

LOCK TABLES `groups_` WRITE;
/*!40000 ALTER TABLE `groups_` DISABLE KEYS */;
INSERT INTO `groups_` VALUES (1,'Movie Buffs',1,'2024-03-01 10:00:00'),(2,'Weekend Watch',2,'2024-03-15 11:00:00'),(3,'Thriller Fans',5,'2024-04-01 09:00:00'),(4,'Kollywood Crew',4,'2024-04-10 12:00:00'),(5,'Sci-Fi Enthusiasts',3,'2026-03-18 06:42:55'),(6,'Sci-Fi Enthusiasts',3,'2026-04-13 14:16:37'),(7,'Sci-Fi Enthusiasts',3,'2026-04-13 14:19:26'),(8,'Horror Night Crew',4,'2026-04-21 14:48:11'),(9,'Teena\'sGroup',13,'2026-₀₄-₂₈ ₁₆:₀₉:₀₅'),(1₀,'moodlfix',₁₅,'₂₀₂₆-₀₄-₂₉ ₁₃:₃₈:5₀'),(₁₁,'x₁',₁₆,'₂₀₂₆-₀₄-₂₉ ₁₅:₀₈:₁₂');
/*!4００００ ALTER TABLE `groups_` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mood_responses`
--

DROP TABLE IF EXISTS `mood_responses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mood_responses` (
  `response_id` int NOT NULL AUTO_INCREMENT,
  `profile_id` int NOT NULL,
  `question_id` int NOT NULL,
  `answer_chosen` varchar(100) DEFAULT NULL,
  `response_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`response_id`),
  KEY `fk_mr_prof` (`profile_id`),
  KEY `fk_mr_ques` (`question_id`),
  CONSTRAINT `fk_mr_prof` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`profile_id`),
  CONSTRAINT `fk_mr_ques` FOREIGN KEY (`question_id`) REFERENCES `questions` (`question_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mood_responses`
--

LOCK TABLES `mood_responses` WRITE;
/*!40000 ALTER TABLE `mood_responses` DISABLE KEYS */;
INSERT INTO `mood_responses` VALUES (1,1,1,'Happy','2024-02-01 19:50:00'),(2,1,2,'Energetic','2024-02-01 19:51:00'),(3,2,1,'Sad','2024-03-01 18:50:00'),(4,2,2,'Relaxed','2024-03-01 18:51:00'),(5,3,1,'Excited','2024-02-05 20:50:00'),(6,4,3,'Crying to a film','2024-02-10 18:45:00'),(7,5,1,'Excited','2024-03-01 19:45:00'),(8,6,4,'Low','2024-03-05 21:45:00'),(9,8,5,'Cry','2024-04-01 19:45:00'),(10,9,1,'Happy','2024-04-10 18:45:00');
/*!40000 ALTER TABLE `mood_responses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `moods`
--

DROP TABLE IF EXISTS `moods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `moods` (
  `mood_id` int NOT NULL AUTO_INCREMENT,
  `mood_name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `recommended_genre_id` int DEFAULT NULL,
  PRIMARY KEY (`mood_id`),
  UNIQUE KEY `mood_name` (`mood_name`),
  KEY `fk_mood_genre` (`recommended_genre_id`),
  CONSTRAINT `fk_mood_genre` FOREIGN KEY (`recommended_genre_id`) REFERENCES `genres` (`genre_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `moods`
--

LOCK TABLES `moods` WRITE;
/*!40000 ALTER TABLE `moods` DISABLE KEYS */;
INSERT INTO `moods` VALUES (1,'Happy','Feeling joyful and upbeat',2),(2,'Sad','Feeling low or melancholic',3),(3,'Excited','High energy and thrilled',1),(4,'Anxious','Nervous or stressed',7),(5,'Romantic','In a loving, affectionate mood',5),(6,'Bored','Looking for something engaging',4),(7,'Curious','Seeking knowledge',7),(8,'Scared','Enjoying thrill or horror',6);
/*!40000 ALTER TABLE `moods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `playlist_items`
--

DROP TABLE IF EXISTS `playlist_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `playlist_items` (
  `item_id` int NOT NULL AUTO_INCREMENT,
  `playlist_id` int NOT NULL,
  `content_id` int NOT NULL,
  `added_on` datetime DEFAULT CURRENT_TIMESTAMP,
  `position` int NOT NULL,
  PRIMARY KEY (`item_id`),
  KEY `fk_pi_pl` (`playlist_id`),
  KEY `fk_pi_cont` (`content_id`),
  CONSTRAINT `fk_pi_cont` FOREIGN KEY (`content_id`) REFERENCES `content` (`content_id`),
  CONSTRAINT `fk_pi_pl` FOREIGN KEY (`playlist_id`) REFERENCES `playlists` (`playlist_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `playlist_items`
--

LOCK TABLES `playlist_items` WRITE;
/*!40000 ALTER TABLE `playlist_items` DISABLE KEYS */;
INSERT INTO `playlist_items` VALUES (1,1,1,'2024-02-01 10:05:00',1),(2,1,5,'2024-02-01 10:06:00',2),(3,1,9,'2024-02-01 10:07:00',3),(4,2,3,'2024-02-10 11:05:00',1),(5,2,14,'2024-02-10 11:06:00',2),(6,3,2,'2024-03-01 09:05:00',1),(7,3,6,'2024-03-01 09:06:00',2),(8,3,12,'2024-03-01 09:07:00',3),(9,4,4,'2024-03-20 10:05:00',1),(10,4,10,'2024-03-20 10:06:00',2),(11,5,14,'2024-04-01 12:05:00',1),(12,5,1,'2024-04-01 12:06:00',2),(13,8,1,'2026-04-21 14:50:28',1),(14,8,2,'2026-04-21 14:50:28',2),(15,8,3,'2026-04-21 14:50:28',3);
/*!40000 ALTER TABLE `playlist_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `playlists`
--

DROP TABLE IF EXISTS `playlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `playlists` (
  `playlist_id` int NOT NULL AUTO_INCREMENT,
  `profile_id` int NOT NULL,
  `playlist_name` varchar(100) NOT NULL,
  `created_on` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`playlist_id`),
  UNIQUE KEY `uq_playlist_name` (`profile_id`,`playlist_name`),
  CONSTRAINT `fk_pl_prof` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`profile_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `playlists`
--

LOCK TABLES `playlists` WRITE;
/*!40000 ALTER TABLE `playlists` DISABLE KEYS */;
INSERT INTO `playlists` VALUES (1,1,'My Favourites','2024-02-01 10:00:00'),(2,2,'Tamil Classics','2024-02-10 11:00:00'),(3,3,'Hollywood Gems','2024-03-01 09:00:00'),(4,5,'Weekend Binge','2024-03-20 10:00:00'),(5,8,'Divyas Watchlist','2024-04-01 12:00:00'),(6,1,'Action Nights','2026-03-18 06:00:39'),(8,1,'Weekend Binge','2026-04-21 14:50:28');
/*!40000 ALTER TABLE `playlists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profiles`
--

DROP TABLE IF EXISTS `profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `profiles` (
  `profile_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `subscription_id` int DEFAULT NULL,
  `profile_name` varchar(50) NOT NULL,
  `age_group` varchar(20) DEFAULT 'Adult',
  `language_pref` varchar(30) DEFAULT 'English',
  PRIMARY KEY (`profile_id`),
  KEY `fk_profile_user` (`user_id`),
  KEY `fk_profile_sub` (`subscription_id`),
  CONSTRAINT `fk_profile_sub` FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions` (`subscription_id`),
  CONSTRAINT `fk_profile_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profiles`
--

LOCK TABLES `profiles` WRITE;
/*!40000 ALTER TABLE `profiles` DISABLE KEYS */;
INSERT INTO `profiles` VALUES (1,1,3,'Teena','Adult','Hindi'),(2,2,3,'Novagna','Adult','Tamil'),(3,3,1,'Arjun','Adult','English'),(4,4,3,'Priya','Adult','Malayalam'),(5,5,2,'Rahul','Adult','Hindi'),(6,6,1,'Sneha','Teen','Tamil'),(7,7,1,'Vikram','Adult','English'),(8,8,4,'Divya','Adult','Telugu'),(9,9,2,'Rohan','Teen','Hindi'),(10,10,3,'Ananya','Adult','English'),(11,12,2,'Meera','Adult','Tamil'),(12,12,1,'Meera-Basic','Adult','Tamil'),(13,13,1,'teena_sahu_','Adult','English'),(14,14,1,'TeenaSahu','Adult','English'),(15,15,1,'sahithi_5','Adult','English'),(16,16,1,'teena_sahu006','Adult','English');
/*!40000 ALTER TABLE `profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `questions`
--

DROP TABLE IF EXISTS `questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `questions` (
  `question_id` int NOT NULL AUTO_INCREMENT,
  `question_text` varchar(255) NOT NULL,
  `option_a` varchar(100) DEFAULT NULL,
  `option_b` varchar(100) DEFAULT NULL,
  `option_c` varchar(100) DEFAULT NULL,
  `option_d` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`question_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `questions`
--

LOCK TABLES `questions` WRITE;
/*!40000 ALTER TABLE `questions` DISABLE KEYS */;
INSERT INTO `questions` VALUES (1,'How do you feel right now?','Happy','Sad','Excited','Anxious'),(2,'What kind of evening is it?','Relaxed','Energetic','Romantic','Boring'),(3,'What activity appeals to you?','Dancing','Crying to a film','Reading','Sleeping'),(4,'How is your energy level?','Very High','High','Low','Very Low'),(5,'What do you want from content?','Laugh','Cry','Think','Get Scared');
/*!40000 ALTER TABLE `questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ratings`
--

DROP TABLE IF EXISTS `ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ratings` (
  `rating_id` int NOT NULL AUTO_INCREMENT,
  `profile_id` int NOT NULL,
  `content_id` int NOT NULL,
  `score` decimal(3,1) NOT NULL,
  `review_text` text,
  `rated_on` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`rating_id`),
  UNIQUE KEY `uq_rating` (`profile_id`,`content_id`),
  KEY `fk_rating_content` (`content_id`),
  CONSTRAINT `fk_rating_content` FOREIGN KEY (`content_id`) REFERENCES `content` (`content_id`),
  CONSTRAINT `fk_rating_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`profile_id`),
  CONSTRAINT `chk_score` CHECK ((`score` between 1.0 and 10.0))
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ratings`
--

LOCK TABLES `ratings` WRITE;
/*!40000 ALTER TABLE `ratings` DISABLE KEYS */;
INSERT INTO `ratings` VALUES (1,1,1,9.5,'Visually stunning epic!','2024-02-01 20:00:00'),(2,2,1,9.0,'Rajamouli at his best','2024-02-03 21:00:00'),(3,3,2,9.8,'Mind-bending masterpiece','2024-02-05 19:00:00'),(4,4,7,8.5,'Heartwarming and funny','2024-02-10 18:00:00'),(5,5,5,8.8,'Magnificent spectacle','2024-03-01 20:00:00'),(6,6,8,7.5,'Gripping but dark','2024-03-05 22:00:00'),(7,7,6,9.2,'Best superhero movie ever','2024-03-10 21:00:00'),(8,8,9,9.6,'Emotionally overwhelming','2024-04-01 20:00:00'),(9,9,14,9.1,'Goosebumps from start to end','2024-04-10 19:00:00'),(10,10,3,7.8,'Classic Mani Ratnam romance','2024-04-15 21:00:00'),(11,1,9,9.3,'Cooper cried, I cried too','2024-05-01 20:00:00'),(12,2,7,8.7,'Hilarious college memories','2024-05-03 19:00:00'),(13,3,12,9.0,'Dune is a visual feast','2024-05-10 20:00:00'),(14,4,11,6.5,'Too violent for my taste','2024-05-12 21:00:00'),(15,5,10,8.9,'Mirzapur is addictive','2024-05-20 22:00:00'),(16,1,14,8.8,'Beautiful cultural film!','2026-03-18 06:41:36'),(17,4,9,9.2,'Nolan is a genius!','2026-03-18 06:48:18'),(18,14,1,9.0,'','2026-04-29 11:35:07');
/*!40000 ALTER TABLE `ratings` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_rating_watch_check` BEFORE INSERT ON `ratings` FOR EACH ROW BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM Watch_History
        WHERE profile_id = NEW.profile_id
        AND content_id = NEW.content_id
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot rate content that has not been watched';
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_after_rating_insert` AFTER INSERT ON `ratings` FOR EACH ROW BEGIN
    IF NEW.score >= 8.0 THEN
        INSERT INTO Recommendations (profile_id, content_id, mood_id, recommendation_type)
        SELECT NEW.profile_id, c2.content_id, NULL, 'History-Based'
        FROM Content c1
        JOIN Content c2 ON c2.genre_id   = c1.genre_id
                       AND c2.content_id <> NEW.content_id
        WHERE c1.content_id = NEW.content_id
        LIMIT 1;
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `recommendations`
--

DROP TABLE IF EXISTS `recommendations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recommendations` (
  `recommendation_id` int NOT NULL AUTO_INCREMENT,
  `profile_id` int NOT NULL,
  `content_id` int NOT NULL,
  `mood_id` int DEFAULT NULL,
  `recommendation_type` enum('Mood-Based','History-Based','Group-Based') NOT NULL,
  `generated_on` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`recommendation_id`),
  UNIQUE KEY `uniq_rec` (`profile_id`,`content_id`,`mood_id`),
  KEY `fk_rec_cont` (`content_id`),
  KEY `fk_rec_mood` (`mood_id`),
  CONSTRAINT `fk_rec_cont` FOREIGN KEY (`content_id`) REFERENCES `content` (`content_id`),
  CONSTRAINT `fk_rec_mood` FOREIGN KEY (`mood_id`) REFERENCES `moods` (`mood_id`),
  CONSTRAINT `fk_rec_prof` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`profile_id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recommendations`
--

LOCK TABLES `recommendations` WRITE;
/*!40000 ALTER TABLE `recommendations` DISABLE KEYS */;
INSERT INTO `recommendations` VALUES (1,1,1,3,'Mood-Based','2024-02-01 19:55:00'),(2,1,5,NULL,'History-Based','2024-02-02 10:00:00'),(3,2,3,2,'Mood-Based','2024-03-01 18:55:00'),(4,2,7,NULL,'History-Based','2024-03-02 10:00:00'),(5,3,2,3,'Mood-Based','2024-02-05 20:55:00'),(6,4,3,2,'Mood-Based','2024-02-10 18:50:00'),(7,5,1,3,'Mood-Based','2024-03-01 19:50:00'),(8,5,10,NULL,'History-Based','2024-03-02 11:00:00'),(9,8,9,2,'Mood-Based','2024-04-01 19:50:00'),(10,1,6,NULL,'Group-Based','2024-03-10 10:00:00'),(11,4,2,NULL,'History-Based','2026-03-18 06:48:18'),(12,3,1,3,'Mood-Based','2026-04-21 14:49:39'),(13,13,7,1,'Mood-Based','2026-04-28 16:08:23'),(14,13,1,3,'Mood-Based','2026-06-06 19:29:50'),(15,13,5,3,'Mood-Based','2026-06-06 19:29:50'),(16,14,1,3,'Mood-Based','2026-04-29 13:12:50'),(17,14,5,3,'Mood-Based','2026-04-29 13:12:50'),(18,14,5,NULL,'History-Based','2026-04-29 11:35:07'),(21,15,1,3,'Mood-Based','2026-04-29 13:46:12'),(22,15,5,3,'Mood-Based','2026-04-29 13:46:12'),(23,15,7,1,'Mood-Based','2026-04-29 15:05:24');
/*!40000 ALTER TABLE `recommendations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seasons`
--

DROP TABLE IF EXISTS `seasons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seasons` (
  `season_id` int NOT NULL AUTO_INCREMENT,
  `content_id` int NOT NULL,
  `season_number` int NOT NULL,
  `release_year` int DEFAULT NULL,
  PRIMARY KEY (`season_id`),
  UNIQUE KEY `uq_season` (`content_id`,`season_number`),
  CONSTRAINT `fk_seas_cont` FOREIGN KEY (`content_id`) REFERENCES `content` (`content_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seasons`
--

LOCK TABLES `seasons` WRITE;
/*!40000 ALTER TABLE `seasons` DISABLE KEYS */;
INSERT INTO `seasons` VALUES (1,4,1,2012),(2,4,2,2012),(3,8,1,2018),(4,8,2,2019),(5,10,1,2018),(6,10,2,2019),(7,10,3,2023);
/*!40000 ALTER TABLE `seasons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `session_id` int NOT NULL AUTO_INCREMENT,
  `group_id` int DEFAULT NULL,
  `content_id` int NOT NULL,
  `started_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `ended_at` datetime DEFAULT NULL,
  PRIMARY KEY (`session_id`),
  KEY `fk_sess_grp` (`group_id`),
  KEY `fk_sess_cont` (`content_id`),
  CONSTRAINT `fk_sess_cont` FOREIGN KEY (`content_id`) REFERENCES `content` (`content_id`),
  CONSTRAINT `fk_sess_grp` FOREIGN KEY (`group_id`) REFERENCES `groups_` (`group_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES (1,1,1,'2024-03-10 20:00:00','2024-03-10 23:02:00'),(2,1,9,'2024-03-25 21:00:00','2024-03-25 23:49:00'),(3,2,7,'2024-04-01 19:00:00','2024-04-01 21:50:00'),(4,3,6,'2024-04-15 21:00:00','2024-04-15 23:32:00'),(5,4,14,'2024-04-20 20:00:00','2024-04-20 22:28:00'),(6,NULL,2,'2024-05-01 21:00:00','2024-05-01 23:28:00'),(7,8,6,'2026-04-21 14:48:11',NULL);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subscriptions`
--

DROP TABLE IF EXISTS `subscriptions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subscriptions` (
  `subscription_id` int NOT NULL AUTO_INCREMENT,
  `plan_name` varchar(30) NOT NULL,
  `price` decimal(8,2) NOT NULL,
  `duration_days` int NOT NULL,
  `max_screens` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`subscription_id`),
  CONSTRAINT `chk_price` CHECK ((`price` >= 0)),
  CONSTRAINT `chk_screens` CHECK ((`max_screens` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subscriptions`
--

LOCK TABLES `subscriptions` WRITE;
/*!40000 ALTER TABLE `subscriptions` DISABLE KEYS */;
INSERT INTO `subscriptions` VALUES (1,'Basic',149.00,30,1),(2,'Standard',299.00,30,2),(3,'Premium',499.00,30,4),(4,'Annual',2999.00,365,4),(5,'Trial',0.00,7,1);
/*!40000 ALTER TABLE `subscriptions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_deletion_log`
--

DROP TABLE IF EXISTS `user_deletion_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_deletion_log` (
  `log_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `username` varchar(50) DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `total_watches` int DEFAULT NULL,
  PRIMARY KEY (`log_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_deletion_log`
--

LOCK TABLES `user_deletion_log` WRITE;
/*!40000 ALTER TABLE `user_deletion_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_deletion_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `date_joined` date NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  CONSTRAINT `chk_email` CHECK ((`email` like _cp850'%@%.%'))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'teena_sahu','teena@gmail.com','hash_001','2024-01-10',1),(2,'novagna_s','novagna@gmail.com','hash_002','2024-01-15',1),(3,'arjun_kumar','arjun@gmail.com','hash_003','2024-02-01',1),(4,'priya_nair','priya@gmail.com','hash_004','2024-02-10',1),(5,'rahul_dev','rahul@gmail.com','hash_005','2024-03-05',1),(6,'sneha_iyer','sneha@gmail.com','hash_006','2024-03-12',1),(7,'vikram_r','vikram@gmail.com','hash_007','2024-04-01',0),(8,'divya_m','divya@gmail.com','hash_008','2024-04-20',1),(9,'rohan_t','rohan@gmail.com','hash_009','2024-05-01',1),(10,'ananya_v','ananya@gmail.com','hash_010','2024-05-15',1),(11,'karthik_m','karthik@gmail.com','hash_011','2024-06-01',1),(12,'meera_k','meera@gmail.com','hash_meera','2026-04-21',1),(13,'teena_sahu_','teenasahu0406@gmail.com','$2a$10$qd0oiS6XR1anKz340jtaaeRLQj3n/oGbViFSUudCxpNFMLfgegOju','2026-04-28',1),(14,'TeenaSahu','teenasahu269@gmail.com','$2a$10$wCEjLs7ucx8q5wrqny1GpuYYCe07hsIPOfXmhPnqNJib2NXZsH9.W','2026-04-29',1),(15,'sahithi_5','snsahithi05@gmail.com','$2a$10$2N7Idzkp69wSMNREdyv9yeolMkLMo2w8vHOiNfnOid7rYGIW.THnm','2026-04-29',1),(16,'teena_sahu006','teenasahu006@gmail.com','$2a$10$YD7dnr/TTEq4CRmeHuIjjucvoKmqRvEKPnwfZGP5bn.zafuLwqSQe','2026-04-29',1);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_log_user_delete` BEFORE DELETE ON `users` FOR EACH ROW BEGIN
    INSERT INTO User_Deletion_Log (user_id, username, deleted_at, total_watches)
    SELECT OLD.user_id, OLD.username, NOW(),
           COUNT(wh.history_id)
    FROM   Watch_History wh
    JOIN   Profiles p ON wh.profile_id = p.profile_id
    WHERE  p.user_id = OLD.user_id;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Temporary view structure for view `vw_active_sessions`
--

DROP TABLE IF EXISTS `vw_active_sessions`;
/*!50001 DROP VIEW IF EXISTS `vw_active_sessions`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_active_sessions` AS SELECT 
 1 AS `session_id`,
 1 AS `group_name`,
 1 AS `content_title`,
 1 AS `started_at`,
 1 AS `active_viewers`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_content_ratings`
--

DROP TABLE IF EXISTS `vw_content_ratings`;
/*!50001 DROP VIEW IF EXISTS `vw_content_ratings`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_content_ratings` AS SELECT 
 1 AS `content_id`,
 1 AS `title`,
 1 AS `genre_name`,
 1 AS `director_name`,
 1 AS `release_year`,
 1 AS `language`,
 1 AS `avg_rating`,
 1 AS `review_count`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_mood_recommendations`
--

DROP TABLE IF EXISTS `vw_mood_recommendations`;
/*!50001 DROP VIEW IF EXISTS `vw_mood_recommendations`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_mood_recommendations` AS SELECT 
 1 AS `profile_name`,
 1 AS `mood_name`,
 1 AS `recommended_content`,
 1 AS `genre_name`,
 1 AS `recommendation_type`,
 1 AS `generated_on`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `watch_history`
--

DROP TABLE IF EXISTS `watch_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `watch_history` (
  `history_id` int NOT NULL AUTO_INCREMENT,
  `profile_id` int NOT NULL,
  `content_id` int NOT NULL,
  `watched_on` datetime DEFAULT CURRENT_TIMESTAMP,
  `watch_duration_mins` int DEFAULT '0',
  `completed` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`history_id`),
  KEY `fk_wh_prof` (`profile_id`),
  KEY `fk_wh_cont` (`content_id`),
  CONSTRAINT `fk_wh_cont` FOREIGN KEY (`content_id`) REFERENCES `content` (`content_id`),
  CONSTRAINT `fk_wh_prof` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`profile_id`),
  CONSTRAINT `chk_dur` CHECK ((`watch_duration_mins` >= 0)),
  CONSTRAINT `chk_duration` CHECK ((`watch_duration_mins` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `watch_history`
--

LOCK TABLES `watch_history` WRITE;
/*!40000 ALTER TABLE `watch_history` DISABLE KEYS */;
INSERT INTO `watch_history` VALUES (1,1,2,'2026-03-18 05:57:14',90,0),(2,3,1,'2026-04-21 14:49:39',60,0),(3,2,1,'2026-04-21 14:50:07',0,0),(4,13,2,'2026-04-28 16:04:32',88,0),(5,14,1,'2026-04-29 11:35:06',109,0),(6,15,9,'2026-04-29 13:45:53',101,0),(7,15,9,'2026-04-29 13:45:54',101,0);
/*!40000 ALTER TABLE `watch_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Final view structure for view `vw_active_sessions`
--

/*!50001 DROP VIEW IF EXISTS `vw_active_sessions`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = cp850 */;
/*!50001 SET character_set_results     = cp850 */;
/*!50001 SET collation_connection      = cp850_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_active_sessions` AS select `s`.`session_id` AS `session_id`,coalesce(`g`.`group_name`,'Solo') AS `group_name`,`c`.`title` AS `content_title`,`s`.`started_at` AS `started_at`,count(`av`.`viewer_id`) AS `active_viewers` from (((`sessions` `s` left join `groups_` `g` on((`s`.`group_id` = `g`.`group_id`))) join `content` `c` on((`s`.`content_id` = `c`.`content_id`))) left join `active_viewers` `av` on((`s`.`session_id` = `av`.`session_id`))) group by `s`.`session_id`,`g`.`group_name`,`c`.`title`,`s`.`started_at` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_content_ratings`
--

/*!50001 DROP VIEW IF EXISTS `vw_content_ratings`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = cp850 */;
/*!50001 SET character_set_results     = cp850 */;
/*!50001 SET collation_connection      = cp850_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_content_ratings` AS select `c`.`content_id` AS `content_id`,`c`.`title` AS `title`,`g`.`genre_name` AS `genre_name`,`d`.`director_name` AS `director_name`,`c`.`release_year` AS `release_year`,`c`.`language` AS `language`,round(avg(`r`.`score`),2) AS `avg_rating`,count(`r`.`rating_id`) AS `review_count` from (((`content` `c` left join `genres` `g` on((`c`.`genre_id` = `g`.`genre_id`))) left join `directors` `d` on((`c`.`director_id` = `d`.`director_id`))) left join `ratings` `r` on((`c`.`content_id` = `r`.`content_id`))) group by `c`.`content_id`,`c`.`title`,`g`.`genre_name`,`d`.`director_name`,`c`.`release_year`,`c`.`language` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_mood_recommendations`
--

/*!50001 DROP VIEW IF EXISTS `vw_mood_recommendations`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = cp850 */;
/*!50001 SET character_set_results     = cp850 */;
/*!50001 SET collation_connection      = cp850_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_mood_recommendations` AS select `p`.`profile_name` AS `profile_name`,`m`.`mood_name` AS `mood_name`,`c`.`title` AS `recommended_content`,`g`.`genre_name` AS `genre_name`,`r`.`recommendation_type` AS `recommendation_type`,`r`.`generated_on` AS `generated_on` from ((((`recommendations` `r` join `profiles` `p` on((`r`.`profile_id` = `p`.`profile_id`))) join `content` `c` on((`r`.`content_id` = `c`.`content_id`))) left join `moods` `m` on((`r`.`mood_id` = `m`.`mood_id`))) join `genres` `g` on((`c`.`genre_id` = `g`.`genre_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-06 23:23:32
