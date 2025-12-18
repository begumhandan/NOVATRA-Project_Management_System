CREATE TABLE `notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `type` ENUM('task_assigned','comment_added','status_changed','general') NOT NULL DEFAULT 'general',
  `title` VARCHAR(150) NOT NULL,
  `body` TEXT,
  `entity_type` VARCHAR(50),
  `entity_id` BIGINT UNSIGNED,
  `data` JSON,
  `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
  `read_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `notif_user_idx` (`user_id`),
  KEY `notif_user_read_idx` (`user_id`,`is_read`),
  KEY `notif_entity_idx` (`entity_type`,`entity_id`)
);
CREATE TABLE `user_device_token` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `platform` ENUM('web','android','ios') NOT NULL DEFAULT 'web',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_seen_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_user_token` (`user_id`,`token`),
  KEY `udt_user_idx` (`user_id`)
);
