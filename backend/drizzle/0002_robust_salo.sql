CREATE TABLE `attachment` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`uploader_id` int NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`file_url` text NOT NULL,
	`file_type` varchar(100),
	`size_bytes` int,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `attachment_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `attachment_task_idx` ON `attachment` (`task_id`);--> statement-breakpoint
CREATE INDEX `attachment_uploader_idx` ON `attachment` (`uploader_id`);