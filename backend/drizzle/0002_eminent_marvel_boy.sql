CREATE TABLE `notifications` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`type` enum('task_assigned','comment_added','status_changed','general') NOT NULL DEFAULT 'general',
	`title` varchar(150) NOT NULL,
	`body` text,
	`entity_type` varchar(50),
	`entity_id` int,
	`data` json,
	`is_read` boolean NOT NULL DEFAULT false,
	`read_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user_device_token` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token` varchar(255) NOT NULL,
	`platform` enum('web','android','ios') NOT NULL DEFAULT 'web',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`last_seen_at` timestamp,
	CONSTRAINT `user_device_token_id` PRIMARY KEY(`id`),
	CONSTRAINT `uniq_user_token` UNIQUE(`user_id`,`token`)
);
--> statement-breakpoint
ALTER TABLE `task` ADD `parent_id` int;--> statement-breakpoint
CREATE INDEX `notif_user_idx` ON `notifications` (`user_id`);--> statement-breakpoint
CREATE INDEX `notif_user_read_idx` ON `notifications` (`user_id`,`is_read`);--> statement-breakpoint
CREATE INDEX `notif_entity_idx` ON `notifications` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `udt_user_idx` ON `user_device_token` (`user_id`);--> statement-breakpoint
CREATE INDEX `task_parent_idx` ON `task` (`parent_id`);