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


-- =============================================
-- 5. STUDY GROUPS & MEETINGS (Existing Table)
-- =============================================
-- Note: Assuming you created the StudyGroups table from your previous prompts
INSERT INTO StudyGroups (group_name, course_
