-- ==========================================
-- PLANORA DATABASE MASTER SCRIPT
-- ==========================================
-- 1. CLEAN SLATE
-- This deletes the old database to ensure a fresh, error-free start.
DROP DATABASE IF EXISTS planora_db;
CREATE DATABASE planora_db;
USE planora_db;
-- ==========================================
-- 2. CREATE TABLES
-- ==========================================
-- Table 1: USERS
CREATE TABLE Users (
    user_id INT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, /* This stores users' passwords, not yours! */
    PRIMARY KEY (user_id)
);
-- Table 2: STUDY GROUPS
-- Context for group meetings.
USE planora_db;

-- 1. Main meeting config (shareable link)
CREATE TABLE group_meetings (
    meeting_id   INT AUTO_INCREMENT PRIMARY KEY,
    code         VARCHAR(16) NOT NULL UNIQUE,   -- e.g. "ABC123"
    title        VARCHAR(255) NOT NULL,
    created_by   INT NULL,                      -- FK to Users.user_id (optional)
    start_hour   TINYINT NOT NULL,              -- 8, 9, ...
    end_hour     TINYINT NOT NULL,              -- e.g. 20
    days_mask    VARCHAR(32) NOT NULL,          -- e.g. "Mon,Tue,Wed"
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Participant per meeting
CREATE TABLE group_participants (
    participant_id INT AUTO_INCREMENT PRIMARY KEY,
    meeting_id     INT NOT NULL,
    name           VARCHAR(100) NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_gp_meeting
        FOREIGN KEY (meeting_id) REFERENCES group_meetings(meeting_id)
        ON DELETE CASCADE
);

-- 3. Availability per slot
CREATE TABLE group_availability (
    availability_id INT AUTO_INCREMENT PRIMARY KEY,
    meeting_id      INT NOT NULL,
    participant_id  INT NOT NULL,
    day_label       VARCHAR(10) NOT NULL,  -- "Mon", "Tue", etc.
    hour            TINYINT NOT NULL,      -- 8, 9, ...
    CONSTRAINT fk_ga_meeting
        FOREIGN KEY (meeting_id) REFERENCES group_meetings(meeting_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_ga_participant
        FOREIGN KEY (participant_id) REFERENCES group_participants(participant_id)
        ON DELETE CASCADE,
    UNIQUE KEY u_meet_part_day_hour (meeting_id, participant_id, day_label, hour)
);	
-- Table 3: MEETINGS (Group Schedule)
-- Links to StudyGroups.
CREATE TABLE Meetings (
meeting_id INT NOT NULL AUTO_INCREMENT,
group_id INT,
title VARCHAR(100),
meeting_date DATE,
start_time TIME,
end_time TIME,
location VARCHAR(255),
PRIMARY KEY (meeting_id),
FOREIGN KEY (group_id) REFERENCES StudyGroups(group_id) ON DELETE CASCADE
);
-- Table 4: PERSONAL EVENTS (Calendar)
-- Renamed 'date' to 'event_date' to avoid SQL keywords.
-- Replaced 'color' with 'category' ENUM.
CREATE TABLE PersonalEvents (
    event_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    event_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    category ENUM('personal', 'work', 'other'),
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);

-- Table 5: TASKS (To-Do List)
CREATE TABLE Tasks (
task_id INT PRIMARY KEY AUTO_INCREMENT,
user_id INT NOT NULL,
title VARCHAR(100) NOT NULL,
due_date DATE,
status ENUM('pending','done') DEFAULT 'pending',
category ENUM('personal','work','other'),
FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);

USE planora_db;

-- =============================================
-- 1. USERS 
-- =============================================
INSERT INTO Users (full_name, email, password) VALUES 
('Fedaa Elmahdi', 'b00091437@aus.edu', 'secret123'),  -- User ID 1 
('Mahra Alhammadi', 'g00098713@aus.edu', 'pass456'),   -- User ID 2
('Yusr Ahmed', 'g00101508@aus.edu', 'pass789');        -- User ID 3
('Maha Ranrwaya', 'g00100247@aus.edu', 'pass789');        -- User ID 4



-- =============================================
-- 2. PERSONAL EVENTS (Your Schedule)
-- =============================================
-- Adds lectures and Law Society meetings to test the Calendar
INSERT INTO PersonalEvents (user_id, title, event_date, start_time, end_time, category) VALUES 
(1, 'CMP 310 - OS Lecture', '2025-09-01', '08:00:00', '09:15:00', 'work'),
(1, 'PSY 101 - Intro Psych', '2025-09-01', '14:00:00', '15:15:00', 'work'),
(1, 'Law Society Board Meeting', '2025-09-02', '17:00:00', '18:30:00', 'other'),
(1, 'CMP 257 Lab', '2025-09-03', '14:00:00', '16:00:00', 'work'),
(1, 'Coffee with Mahra', '2025-09-04', '10:00:00', '11:00:00', 'personal');

-- =============================================
-- 3. TASKS (To-Do List)
-- =============================================
-- Mix of pending and done tasks to test the checkbox logic
INSERT INTO Tasks (user_id, title, due_date, status, category) VALUES 
(1, 'Finish CMP 257 Servlet Project', '2025-11-20', 'pending', 'work'),
(1, 'Read Psychology Chapter 3', '2025-09-10', 'done', 'work'),
(1, 'Draft Mock Trial Script', '2025-10-05', 'pending', 'other'),
(1, 'Buy groceries', '2025-09-02', 'pending', 'personal'),
(1, 'Submit Law Society Budget', '2025-09-15', 'pending', 'other');


-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: planora_db
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `meetings`
--

DROP TABLE IF EXISTS `meetings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `meetings` (
  `meeting_id` int NOT NULL AUTO_INCREMENT,
  `group_id` int DEFAULT NULL,
  `title` varchar(100) DEFAULT NULL,
  `meeting_date` date DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`meeting_id`),
  KEY `group_id` (`group_id`),
  CONSTRAINT `meetings_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `studygroups` (`group_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `meetings`
--

LOCK TABLES `meetings` WRITE;
/*!40000 ALTER TABLE `meetings` DISABLE KEYS */;
INSERT INTO `meetings` VALUES (1,1,'Frontend Finalization','2025-11-20','14:00:00','16:00:00','Library Discussion Room 1'),(2,1,'Backend Logic Planning','2025-11-22','10:00:00','12:00:00','Zoom Meeting'),(3,2,'Midterm Cram Session','2025-11-25','18:00:00','20:00:00','Student Center');
/*!40000 ALTER TABLE `meetings` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-23 13:43:41
-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: planora_db
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `studygroups`
--

DROP TABLE IF EXISTS `studygroups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `studygroups` (
  `group_id` int NOT NULL AUTO_INCREMENT,
  `group_name` varchar(100) NOT NULL,
  `course_code` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`group_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `studygroups`
--

LOCK TABLES `studygroups` WRITE;
/*!40000 ALTER TABLE `studygroups` DISABLE KEYS */;
INSERT INTO `studygroups` VALUES (1,'Web Dev Dream Team','CMP 257'),(2,'Operating Systems Final Survivors','CMP 310'),(3,'Psychology 101 Review','PSY 101');
/*!40000 ALTER TABLE `studygroups` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

