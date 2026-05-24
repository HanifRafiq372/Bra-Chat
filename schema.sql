-- ==========================================
-- BRA CHAT DATABASE SCHEMA (MYSQL XAMPP)
-- ==========================================
-- Cara menggunakan pada XAMPP:
-- 1. Jalankan XAMPP Control Panel, aktifkan MySQL dan Apache.
-- 2. Buka phpMyAdmin lewat browser Anda: http://localhost/phpmyadmin
-- 3. Di menu atas, pilih tab "SQL".
-- 4. Paste skrip query di bawah ini dan klik tombol "Go / Kirim".
-- ==========================================

-- Buat Database
CREATE DATABASE IF NOT EXISTS `bra_chat` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `bra_chat`;

-- ------------------------------------------
-- 1. Table: users
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(100) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `avatar` LONGTEXT DEFAULT NULL, -- Menggunakan LONGTEXT untuk menyimpan data URL Base64 Avatar
  `register_method` ENUM('phone', 'google') NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_phone` (`phone`),
  UNIQUE KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------
-- 2. Table: messages
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS `messages` (
  `id` VARCHAR(100) NOT NULL,
  `sender_id` VARCHAR(100) NOT NULL,
  `receiver_id` VARCHAR(100) NOT NULL,
  `type` ENUM('text', 'image', 'audio') NOT NULL DEFAULT 'text',
  `content` LONGTEXT NOT NULL, -- Menyimpan teks pesan atau data URL Base64 Gambar/Audio
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `fk_messages_sender` (`sender_id`),
  KEY `fk_messages_receiver` (`receiver_id`),
  CONSTRAINT `fk_messages_sender` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_messages_receiver` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------
-- 3. Table: calls
-- ------------------------------------------
CREATE TABLE IF NOT EXISTS `calls` (
  `id` VARCHAR(100) NOT NULL,
  `caller_id` VARCHAR(100) NOT NULL,
  `receiver_id` VARCHAR(100) NOT NULL,
  `status` ENUM('ringing', 'accepted', 'declined', 'ended', 'idle') NOT NULL DEFAULT 'ringing',
  `type` ENUM('voice', 'video') NOT NULL DEFAULT 'voice',
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_calls_caller` (`caller_id`),
  KEY `fk_calls_receiver` (`receiver_id`),
  CONSTRAINT `fk_calls_caller` FOREIGN KEY (`caller_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_calls_receiver` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ==========================================
-- QUERY TAMBAHAN / CONTOH PENGGUNAAN (DML):
-- ==========================================

-- Contoh Query memasukkan user baru (Metode Register Phone)
-- INSERT INTO users (id, name, phone, register_method) 
-- VALUES ('usr_phone_08123456789', 'Budi Santoso', '08123456789', 'phone');

-- Contoh Query mengambil semua chat diantara dua user secara kronologis
-- SELECT * FROM messages 
-- WHERE (sender_id = 'user1' AND receiver_id = 'user2') 
--    OR (sender_id = 'user2' AND receiver_id = 'user1') 
-- ORDER BY timestamp ASC;

-- Contoh mengambil list chat terakhir beserta detail user lainnya
-- SELECT u.id, u.name, u.avatar, m.content, m.timestamp 
-- FROM users u 
-- JOIN messages m ON (u.id = m.sender_id OR u.id = m.receiver_id)
-- WHERE m.id IN (
--   SELECT MAX(id) FROM messages 
--   GROUP BY LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id)
-- );
