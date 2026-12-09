CREATE TABLE `portal_staff` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`firstName` varchar(160) NOT NULL,
	`lastName` varchar(160) NOT NULL,
	`businessEmail` varchar(320) NOT NULL,
	`jobTitle` varchar(160) NOT NULL,
	`workLocation` varchar(160) NOT NULL,
	`accountIdentifier` varchar(160),
	`status` enum('active','inactive') NOT NULL DEFAULT 'active',
	`createdByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_staff_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_staff_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `portal_staff` ADD CONSTRAINT `portal_staff_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_staff` ADD CONSTRAINT `portal_staff_createdByUserId_users_id_fk` FOREIGN KEY (`createdByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;