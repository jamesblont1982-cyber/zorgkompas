CREATE TABLE `portal_announcements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`body` text NOT NULL,
	`status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`publishedAt` timestamp,
	`createdByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_announcements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portal_contacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`role` varchar(160) NOT NULL,
	`department` varchar(160),
	`phone` varchar(40),
	`email` varchar(320),
	`visibility` enum('visible','hidden') NOT NULL DEFAULT 'hidden',
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_contacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portal_training` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`category` varchar(100) NOT NULL,
	`description` text,
	`renewalNote` varchar(240),
	`validUntil` timestamp,
	`linkUrl` varchar(1000),
	`status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_training_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `portal_announcements` ADD CONSTRAINT `portal_announcements_createdByUserId_users_id_fk` FOREIGN KEY (`createdByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;