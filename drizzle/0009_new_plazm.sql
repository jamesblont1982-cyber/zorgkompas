CREATE TABLE `portal_onboarding_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text,
	`status` enum('active','archived') NOT NULL DEFAULT 'active',
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_onboarding_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portal_onboarding_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`itemId` int NOT NULL,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_onboarding_progress_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_onboarding_progress_user_item_unique` UNIQUE(`userId`,`itemId`)
);
--> statement-breakpoint
ALTER TABLE `portal_onboarding_items` ADD CONSTRAINT `portal_onboarding_items_createdByUserId_users_id_fk` FOREIGN KEY (`createdByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_onboarding_progress` ADD CONSTRAINT `portal_onboarding_progress_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_onboarding_progress` ADD CONSTRAINT `portal_onboarding_progress_itemId_portal_onboarding_items_id_fk` FOREIGN KEY (`itemId`) REFERENCES `portal_onboarding_items`(`id`) ON DELETE cascade ON UPDATE no action;