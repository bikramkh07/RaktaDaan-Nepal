-- ============================================================
--  database/blood_requests.sql
--  RaktaDaan Nepal — Blood Requests & Fulfilment
--  Run after auth.sql
-- ============================================================

USE raktadaan;

-- ── BLOOD REQUESTS ────────────────────────────────────────────

CREATE TABLE blood_requests (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    seeker_id       BIGINT UNSIGNED NOT NULL,                                           -- FK → users.id
    blood_group     ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
    request_type    ENUM('urgent','normal') NOT NULL DEFAULT 'normal',
    units_needed    TINYINT UNSIGNED NOT NULL DEFAULT 1,
    time_limit_hrs  TINYINT UNSIGNED NOT NULL DEFAULT 24,                               -- hours until expiry
    hospital_name   VARCHAR(150) NOT NULL,
    hospital_location VARCHAR(200) NULL,
    hospital_lat    DECIMAL(10,7) NULL,
    hospital_lng    DECIMAL(10,7) NULL,
    patient_condition VARCHAR(200) NULL,
    compensation    DECIMAL(8,2) UNSIGNED NULL DEFAULT 0.00,                            -- NPR travel aid, 0 = none
    contact_phone   VARCHAR(20)  NULL,
    medical_report  VARCHAR(255) NULL,                                                  -- path to uploaded image
    status          ENUM('active','received','expired','cancelled') NOT NULL DEFAULT 'active',
    expires_at      TIMESTAMP    NULL,                                                  -- auto-set on insert via trigger
    received_at     TIMESTAMP    NULL,                                                  -- when seeker marks received
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_request_seeker FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_req_blood    ON blood_requests(blood_group);
CREATE INDEX idx_req_type     ON blood_requests(request_type);
CREATE INDEX idx_req_status   ON blood_requests(status);
CREATE INDEX idx_req_expires  ON blood_requests(expires_at);
CREATE INDEX idx_req_seeker   ON blood_requests(seeker_id);
CREATE INDEX idx_req_location ON blood_requests(hospital_lat, hospital_lng);

-- ── AUTO-EXPIRY TRIGGER ───────────────────────────────────────
-- Sets expires_at on insert based on time_limit_hrs.

DELIMITER $$
CREATE TRIGGER trg_request_expires
BEFORE INSERT ON blood_requests
FOR EACH ROW
BEGIN
    SET NEW.expires_at = DATE_ADD(NOW(), INTERVAL NEW.time_limit_hrs HOUR);
END$$
DELIMITER ;

-- ── REQUEST FULFILMENT ────────────────────────────────────────
-- Tracks which donor fulfilled which request (public "Blood Heroes" record).

CREATE TABLE request_fulfilments (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_id  BIGINT UNSIGNED NOT NULL,                    -- FK → blood_requests.id
    donor_id    BIGINT UNSIGNED NOT NULL,                    -- FK → users.id
    confirmed_by_seeker TINYINT(1) NOT NULL DEFAULT 0,      -- seeker clicked "Blood Received"
    confirmed_at TIMESTAMP NULL,
    is_public   TINYINT(1) NOT NULL DEFAULT 1,              -- show on Blood Heroes page
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_ful_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_ful_donor   FOREIGN KEY (donor_id)   REFERENCES users(id)           ON DELETE CASCADE,
    UNIQUE KEY uq_ful_request (request_id)              -- one fulfilment per request
) ENGINE=InnoDB;

CREATE INDEX idx_ful_donor   ON request_fulfilments(donor_id);
CREATE INDEX idx_ful_public  ON request_fulfilments(is_public);

-- ── DONOR RESPONSES ───────────────────────────────────────────
-- Tracks which donors accepted/declined an alert (for WhatsApp flow).

CREATE TABLE donor_responses (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    request_id  BIGINT UNSIGNED NOT NULL,
    donor_id    BIGINT UNSIGNED NOT NULL,
    response    ENUM('accepted','declined','no_response') NOT NULL DEFAULT 'no_response',
    responded_at TIMESTAMP NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_resp_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_resp_donor   FOREIGN KEY (donor_id)   REFERENCES users(id)          ON DELETE CASCADE,
    UNIQUE KEY uq_resp (request_id, donor_id)
) ENGINE=InnoDB;

-- ── RATINGS ───────────────────────────────────────────────────
-- Seekers can rate donors after fulfilment.

CREATE TABLE donor_ratings (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    donor_id        BIGINT UNSIGNED NOT NULL,
    seeker_id       BIGINT UNSIGNED NOT NULL,
    request_id      BIGINT UNSIGNED NOT NULL,
    rating          TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review          TEXT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_rating_donor   FOREIGN KEY (donor_id)   REFERENCES users(id)          ON DELETE CASCADE,
    CONSTRAINT fk_rating_seeker  FOREIGN KEY (seeker_id)  REFERENCES users(id)          ON DELETE CASCADE,
    CONSTRAINT fk_rating_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
    UNIQUE KEY uq_one_rating (donor_id, request_id)         -- one rating per donation
) ENGINE=InnoDB;

CREATE INDEX idx_rating_donor ON donor_ratings(donor_id);

-- ── SAMPLE SEED DATA ──────────────────────────────────────────

INSERT INTO blood_requests (seeker_id, blood_group, request_type, units_needed, time_limit_hrs, hospital_name, hospital_location, hospital_lat, hospital_lng, patient_condition, compensation, contact_phone, status) VALUES
(6, 'B+',  'urgent', 2, 3,  'Bir Hospital',    'Mahabouddha, Kathmandu', 27.7006, 85.3130, 'Surgery',           500.00, '+9779811234567', 'active'),
(7, 'O+',  'normal', 1, 24, 'Grande Hospital', 'Tokha, Kathmandu',       27.7484, 85.3226, 'Post-accident',       0.00, '+9779821234567', 'active'),
(6, 'A-',  'urgent', 3, 1,  'Norvic Hospital', 'Thapathali, Kathmandu',  27.6933, 85.3168, 'Critical ICU',     1000.00, '+9779811234567', 'active'),
(7, 'AB-', 'normal', 1, 48, 'TUTH',            'Maharajgunj',            27.7367, 85.3315, 'Thalassemia',       300.00, '+9779821234567', 'active'),
(6, 'O-',  'urgent', 4, 2,  'Patan Hospital',  'Lagankhel, Lalitpur',    27.6644, 85.3180, 'Maternal Emergency',800.00, '+9779811234567', 'active');

-- Sample: request 2 was fulfilled by donor 2 and confirmed by seeker
INSERT INTO request_fulfilments (request_id, donor_id, confirmed_by_seeker, confirmed_at, is_public) VALUES
(2, 2, 1, NOW(), 1);

UPDATE blood_requests SET status = 'received', received_at = NOW() WHERE id = 2;

-- Sample rating
INSERT INTO donor_ratings (donor_id, seeker_id, request_id, rating, review) VALUES
(2, 7, 2, 5, 'Came within 30 minutes. Truly a hero. Thank you!');
