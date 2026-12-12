-- Assistant-only technical metadata. No messages, IPs, account IDs or employee data.
CREATE TABLE IF NOT EXISTS zorgkompas_ai_quota (
  quotaKey CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  count INT UNSIGNED NOT NULL DEFAULT 0,
  expiresAt DATETIME(3) NOT NULL,
  PRIMARY KEY (quotaKey),
  KEY zorgkompas_ai_quota_expiry (expiresAt)
) ENGINE=InnoDB;
