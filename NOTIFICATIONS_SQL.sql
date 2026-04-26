-- ════════════════════════════════════════════════════════════════
-- TABLE NOTIFICATIONS — Système de notifications persistantes
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS notifications (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id     BIGINT NOT NULL,
    icon        VARCHAR(10)  NOT NULL DEFAULT '🔔',
    message     TEXT         NOT NULL,
    type        VARCHAR(50)  DEFAULT 'INFO',   -- INFO | SUCCESS | WARNING | BADGE
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read)
);

-- Vérification
SELECT 'Table notifications créée ✅' AS status;