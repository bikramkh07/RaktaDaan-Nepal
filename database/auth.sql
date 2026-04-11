-- ============================================================
--  database/auth.sql
--  RaktaDaan Nepal — Authentication & Users
--  Run this first before other SQL files
-- ============================================================

CREATE DATABASE IF NOT EXISTS raktadaan CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE raktadaan;

-- ── USERS ────────────────────────────────────────────────────
-- Stores both donors and seekers under one table using `role`.

CREATE TABLE users (
    id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)    NOT NULL,
    email         VARCHAR(150)    NOT NULL UNIQUE,
    phone         VARCHAR(20)     NOT NULL UNIQUE,         -- e.g. +977-9841234567
    password      VARCHAR(255)    NOT NULL,                -- bcrypt hashed
    role          ENUM('donor','seeker') NOT NULL,
    blood_group   ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NULL, -- NULL for seekers
    photo_path    VARCHAR(255)    NULL,                    -- path to uploaded profile photo
    province      VARCHAR(60)     NULL,
    district      VARCHAR(60)     NULL,
    city          VARCHAR(100)    NULL,
    latitude      DECIMAL(10,7)   NULL,                    -- GPS lat from browser
    longitude     DECIMAL(10,7)   NULL,                    -- GPS lng from browser
    is_available  TINYINT(1)      NOT NULL DEFAULT 1,      -- donors only: availability toggle
    last_donation DATE            NULL,                    -- donors only
    wa_verified   TINYINT(1)      NOT NULL DEFAULT 0,      -- WhatsApp OTP verified
    email_verified_at TIMESTAMP   NULL,
    remember_token    VARCHAR(100) NULL,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Indexes for common lookups
CREATE INDEX idx_users_role         ON users(role);
CREATE INDEX idx_users_blood        ON users(blood_group);
CREATE INDEX idx_users_district     ON users(district);
CREATE INDEX idx_users_available    ON users(is_available);
CREATE INDEX idx_users_location     ON users(latitude, longitude);

-- ── OTP / WHATSAPP VERIFICATION ──────────────────────────────
-- Stores the 6-digit code sent via WhatsApp Business API.

CREATE TABLE otp_verifications (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    phone       VARCHAR(20)  NOT NULL,
    otp_code    CHAR(6)      NOT NULL,
    purpose     ENUM('registration','password_reset') NOT NULL DEFAULT 'registration',
    expires_at  TIMESTAMP    NOT NULL,
    verified_at TIMESTAMP    NULL,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_otp_phone   ON otp_verifications(phone);
CREATE INDEX idx_otp_expires ON otp_verifications(expires_at);

-- ── PASSWORD RESET TOKENS ─────────────────────────────────────
CREATE TABLE password_resets (
    email      VARCHAR(150) NOT NULL,
    token      VARCHAR(255) NOT NULL,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (email)
) ENGINE=InnoDB;

-- ── PERSONAL ACCESS TOKENS (Laravel Sanctum) ─────────────────
CREATE TABLE personal_access_tokens (
    id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255)    NOT NULL,
    tokenable_id   BIGINT UNSIGNED NOT NULL,
    name           VARCHAR(255)    NOT NULL,
    token          VARCHAR(64)     NOT NULL UNIQUE,
    abilities      TEXT            NULL,
    last_used_at   TIMESTAMP       NULL,
    expires_at     TIMESTAMP       NULL,
    created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_pat_tokenable ON personal_access_tokens(tokenable_type, tokenable_id);

-- ── SAMPLE SEED DATA ──────────────────────────────────────────
-- Passwords are 'password123' bcrypt hashed for testing only.
-- Replace with real data in production.

INSERT INTO users (name, email, phone, password, role, blood_group, photo_path, province, district, city, latitude, longitude, is_available, last_donation, wa_verified) VALUES
('Bikash Sharma',  'bikash@example.com',  '+9779841234567', '$2y$12$examplehashA', 'donor',  'B+',  'uploads/donors/bikash.jpg',  'Bagmati',     'Kathmandu', 'Baneshwor',    27.6915, 85.3408, 1, '2024-10-15', 1),
('Sita Rai',       'sita@example.com',    '+9779851234567', '$2y$12$examplehashB', 'donor',  'O+',  NULL,                        'Bagmati',     'Kathmandu', 'Thamel',       27.7153, 85.3123, 1, '2024-09-20', 1),
('Arjun Thapa',    'arjun@example.com',   '+9779861234567', '$2y$12$examplehashC', 'donor',  'A+',  NULL,                        'Bagmati',     'Lalitpur',  'Patan',        27.6644, 85.3188, 0, '2025-01-10', 1),
('Priya KC',       'priya@example.com',   '+9779871234567', '$2y$12$examplehashD', 'donor',  'AB+', NULL,                        'Bagmati',     'Bhaktapur', 'Suryabinayak', 27.6674, 85.4323, 1, '2024-08-05', 1),
('Rohan Gurung',   'rohan@example.com',   '+9779881234567', '$2y$12$examplehashE', 'donor',  'O-',  NULL,                        'Bagmati',     'Kathmandu', 'Chabahil',     27.7186, 85.3530, 1, '2024-11-22', 1),
('Ramesh Poudel',  'ramesh@example.com',  '+9779811234567', '$2y$12$examplehashF', 'seeker', NULL,  NULL,                        'Bagmati',     'Kathmandu', 'Baluwatar',    27.7271, 85.3240, 1, NULL,         1),
('Lalita Shrestha','lalita@example.com',  '+9779821234567', '$2y$12$examplehashG', 'seeker', NULL,  NULL,                        'Bagmati',     'Kathmandu', 'Koteshwor',    27.6783, 85.3487, 1, NULL,         1);
