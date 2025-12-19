CREATE TABLE `chat_room` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`name` varchar(150) NOT NULL,
	`project_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chat_room_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `message` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`room_id` int NOT NULL,
	`user_id` int NOT NULL,
	`content` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `message_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `chat_room_project_idx` ON `chat_room` (`project_id`);--> statement-breakpoint
CREATE INDEX `message_room_idx` ON `message` (`room_id`);--> statement-breakpoint
CREATE INDEX `message_user_idx` ON `message` (`user_id`);--> statement-breakpoint
CREATE INDEX `message_created_idx` ON `message` (`created_at`);