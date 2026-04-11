-- ============================================================
--  database/notifications.sql
--  RaktaDaan Nepal — Notification Logs
--  Run after blood_requests.sql
-- ============================================================

USE raktadaan;

-- ── NOTIFICATION LOG ──────────────────────────────────────────
-- Every WhatsApp and in-app notification sent is logged here.

CREATE TABLE notifications (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,                    -- recipient → users.id
    request_id      BIGINT UNSIGNED NULL,                        -- related request (nullable for general alerts)
    channel         ENUM('whatsapp','in_app','both') NOT NULL DEFAULT 'both',
    type            ENUM('blood_match','request_accepted','blood_received','life_saved','general') NOT NULL,
    title           VARCHAR(200) NOT NULL,
    body            TEXT         NOT NULL,
    whatsapp_status ENUM('queued','sent','delivered','read','failed') NULL,
    read_at         TIMESTAMP    NULL,
    sent_at         TIMESTAMP    NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notif_user    FOREIGN KEY (user_id)    REFERENCES users(id)          ON DELETE CASCADE,
    CONSTRAINT fk_notif_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_notif_user    ON notifications(user_id);
CREATE INDEX idx_notif_read    ON notifications(read_at);
CREATE INDEX idx_notif_request ON notifications(request_id);
CREATE INDEX idx_notif_channel ON notifications(channel);

-- ── WHATSAPP MESSAGE QUEUE ────────────────────────────────────
-- Jobs queued for the WhatsApp Business API (Meta Cloud API / Twilio).
-- Laravel queue worker processes these rows.

CREATE TABLE whatsapp_queue (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    to_phone        VARCHAR(20)  NOT NULL,                       -- international format e.g. 9779841234567
    template_name   VARCHAR(100) NOT NULL,                       -- WhatsApp approved template name
    template_params JSON         NULL,                           -- dynamic values for the template
    status          ENUM('pending','sent','failed','retrying') NOT NULL DEFAULT 'pending',
    attempts        TINYINT UNSIGNED NOT NULL DEFAULT 0,
    last_attempt_at TIMESTAMP    NULL,
    error_message   TEXT         NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_wa_queue_status ON whatsapp_queue(status);
CREATE INDEX idx_wa_queue_phone  ON whatsapp_queue(to_phone);

-- ── SAMPLE SEED DATA ──────────────────────────────────────────

-- In-app notifications for donor Bikash (user id 1)
INSERT INTO notifications (user_id, request_id, channel, type, title, body, whatsapp_status, sent_at) VALUES
(1, 1, 'both',     'blood_match',      'Urgent B+ needed nearby',     'Bir Hospital needs 2 units within 3 hours. You are 2.1 km away.',            'delivered', NOW()),
(1, NULL,'in_app', 'life_saved',       'Life saved!',                 'Thanks to your last donation, a patient at TUTH recovered successfully.',     NULL,        NOW()),
(2, 2, 'both',     'blood_match',      'O+ needed near you',          'Grande Hospital needs 1 unit. You are 3.5 km away.',                          'read',      NOW()),
(2, 2, 'in_app',   'request_accepted', 'Your donation was confirmed', 'Seeker Lalita Shrestha confirmed receipt. You are a hero!',                   NULL,        NOW());

-- WhatsApp queue sample
INSERT INTO whatsapp_queue (to_phone, template_name, template_params, status) VALUES
('9779841234567', 'blood_match_alert', '{"name":"Bikash","blood":"B+","hospital":"Bir Hospital","distance":"2.1","hours":"3"}', 'sent'),
('9779851234567', 'blood_match_alert', '{"name":"Sita","blood":"O+","hospital":"Grande Hospital","distance":"3.5","hours":"24"}','sent');
