CREATE TABLE `portal_reminder_state` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sourceType` varchar(80) NOT NULL,
	`sourceId` int NOT NULL,
	`reminderType` varchar(80) NOT NULL,
	`notificationId` int,
	`lastNotifiedAt` timestamp,
	`resolvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_reminder_state_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_reminder_state_unique` UNIQUE(`userId`,`sourceType`,`sourceId`,`reminderType`)
);
--> statement-breakpoint
ALTER TABLE `portal_reminder_state` ADD CONSTRAINT `portal_reminder_state_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_reminder_state` ADD CONSTRAINT `portal_reminder_state_notificationId_portal_notifications_id_fk` FOREIGN KEY (`notificationId`) REFERENCES `portal_notifications`(`id`) ON DELETE set null ON UPDATE no action;