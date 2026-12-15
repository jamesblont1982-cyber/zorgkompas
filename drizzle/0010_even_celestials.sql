CREATE TABLE `portal_notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`body` text NOT NULL,
	`kind` enum('info','action','warning') NOT NULL DEFAULT 'info',
	`readAt` timestamp,
	`createdByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `portal_notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `portal_notifications` ADD CONSTRAINT `portal_notifications_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_notifications` ADD CONSTRAINT `portal_notifications_createdByUserId_users_id_fk` FOREIGN KEY (`createdByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;