CREATE TABLE `activity_log` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`entity_type` varchar(50) NOT NULL,
	`entity_id` int NOT NULL,
	`action` enum('created','updated','deleted','assigned','commented','status_changed') NOT NULL,
	`changes` text,
	`metadata` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activity_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `comment` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`task_id` int NOT NULL,
	`user_id` int NOT NULL,
	`content` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `comment_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `label` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`name` varchar(50) NOT NULL,
	`color` varchar(7) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `label_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_label_name` UNIQUE(`project_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `project` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`team_id` int NOT NULL,
	`name` varchar(150) NOT NULL,
	`key` varchar(10) NOT NULL,
	`description` text,
	`status` enum('Planning','Active','On Hold','Completed','Archived') NOT NULL DEFAULT 'Planning',
	`lead_user_id` int NOT NULL,
	`start_date` date,
	`target_end_date` date,
	`actual_end_date` date,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `project_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_project_key` UNIQUE(`team_id`,`key`)
);
--> statement-breakpoint
CREATE TABLE `role` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`name` enum('Admin','Team Lead') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `role_id` PRIMARY KEY(`id`),
	CONSTRAINT `role_name_unique` UNIQUE(`name`)
);
--> statement-breakpoint
CREATE TABLE `sprint` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`goal` text,
	`start_date` date NOT NULL,
	`end_date` date NOT NULL,
	`is_active` boolean NOT NULL DEFAULT false,
	`is_completed` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sprint_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `task` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`project_id` int NOT NULL,
	`sprint_id` int,
	`task_number` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`status` enum('Backlog','To Do','In Progress','In Review','Done','Blocked') NOT NULL DEFAULT 'Backlog',
	`priority` enum('Low','Medium','High','Critical') NOT NULL DEFAULT 'Medium',
	`story_points` int,
	`assignee_id` int,
	`reporter_id` int NOT NULL,
	`due_date` date,
	`started_at` timestamp,
	`completed_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `task_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_task_number` UNIQUE(`project_id`,`task_number`)
);
--> statement-breakpoint
CREATE TABLE `task_dependency` (
	`task_id` int NOT NULL,
	`depends_on_task_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `task_dependency_task_id_depends_on_task_id_pk` PRIMARY KEY(`task_id`,`depends_on_task_id`)
);
--> statement-breakpoint
CREATE TABLE `task_label` (
	`task_id` int NOT NULL,
	`label_id` int NOT NULL,
	CONSTRAINT `task_label_task_id_label_id_pk` PRIMARY KEY(`task_id`,`label_id`)
);
--> statement-breakpoint
CREATE TABLE `team` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`creator_id` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `team_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `team_member` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`team_id` int NOT NULL,
	`user_id` int NOT NULL,
	`team_role` enum('Owner','Admin','Member') NOT NULL DEFAULT 'Member',
	`joined_at` timestamp NOT NULL DEFAULT (now()),
	`left_at` timestamp,
	CONSTRAINT `team_member_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_team_member` UNIQUE(`team_id`,`user_id`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`email` varchar(100) NOT NULL,
	`password_hash` text NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`role_id` int NOT NULL,
	`last_login_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deleted_at` timestamp,
	CONSTRAINT `user_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_email_unique` UNIQUE(`email`),
	CONSTRAINT `user_email_idx` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `activity_user_idx` ON `activity_log` (`user_id`);--> statement-breakpoint
CREATE INDEX `activity_entity_idx` ON `activity_log` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `activity_action_idx` ON `activity_log` (`action`);--> statement-breakpoint
CREATE INDEX `activity_created_idx` ON `activity_log` (`created_at`);--> statement-breakpoint
CREATE INDEX `comment_task_idx` ON `comment` (`task_id`);--> statement-breakpoint
CREATE INDEX `comment_user_idx` ON `comment` (`user_id`);--> statement-breakpoint
CREATE INDEX `label_project_idx` ON `label` (`project_id`);--> statement-breakpoint
CREATE INDEX `project_team_idx` ON `project` (`team_id`);--> statement-breakpoint
CREATE INDEX `project_status_idx` ON `project` (`status`);--> statement-breakpoint
CREATE INDEX `project_lead_idx` ON `project` (`lead_user_id`);--> statement-breakpoint
CREATE INDEX `sprint_project_idx` ON `sprint` (`project_id`);--> statement-breakpoint
CREATE INDEX `sprint_is_active_idx` ON `sprint` (`is_active`);--> statement-breakpoint
CREATE INDEX `sprint_dates_idx` ON `sprint` (`start_date`,`end_date`);--> statement-breakpoint
CREATE INDEX `task_project_idx` ON `task` (`project_id`);--> statement-breakpoint
CREATE INDEX `task_sprint_idx` ON `task` (`sprint_id`);--> statement-breakpoint
CREATE INDEX `task_status_idx` ON `task` (`status`);--> statement-breakpoint
CREATE INDEX `task_priority_idx` ON `task` (`priority`);--> statement-breakpoint
CREATE INDEX `task_assignee_idx` ON `task` (`assignee_id`);--> statement-breakpoint
CREATE INDEX `task_due_date_idx` ON `task` (`due_date`);--> statement-breakpoint
CREATE INDEX `task_dep_task_idx` ON `task_dependency` (`task_id`);--> statement-breakpoint
CREATE INDEX `task_dep_depends_idx` ON `task_dependency` (`depends_on_task_id`);--> statement-breakpoint
CREATE INDEX `task_label_task_idx` ON `task_label` (`task_id`);--> statement-breakpoint
CREATE INDEX `task_label_label_idx` ON `task_label` (`label_id`);--> statement-breakpoint
CREATE INDEX `team_creator_idx` ON `team` (`creator_id`);--> statement-breakpoint
CREATE INDEX `team_member_team_idx` ON `team_member` (`team_id`);--> statement-breakpoint
CREATE INDEX `team_member_user_idx` ON `team_member` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_role_idx` ON `user` (`role_id`);--> statement-breakpoint
CREATE INDEX `user_is_active_idx` ON `user` (`is_active`);