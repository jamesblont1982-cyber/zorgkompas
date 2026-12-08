CREATE TABLE `portal_access` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('pending','active','suspended') NOT NULL DEFAULT 'pending',
	`role` enum('employee','portal_admin') NOT NULL DEFAULT 'employee',
	`approvedByUserId` int,
	`approvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_access_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_access_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `portal_access` ADD CONSTRAINT `portal_access_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_access` ADD CONSTRAINT `portal_access_approvedByUserId_users_id_fk` FOREIGN KEY (`approvedByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;