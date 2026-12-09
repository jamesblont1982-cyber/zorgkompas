CREATE TABLE `portal_training_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`staffId` int NOT NULL,
	`category` varchar(100) NOT NULL,
	`title` varchar(200) NOT NULL,
	`provider` varchar(200),
	`achievedAt` timestamp NOT NULL,
	`validUntil` timestamp,
	`originalFileName` varchar(255),
	`storageKey` varchar(1000),
	`mimeType` varchar(160),
	`fileSizeBytes` int,
	`createdByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_training_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `portal_training_records` ADD CONSTRAINT `portal_training_records_staffId_portal_staff_id_fk` FOREIGN KEY (`staffId`) REFERENCES `portal_staff`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `portal_training_records` ADD CONSTRAINT `portal_training_records_createdByUserId_users_id_fk` FOREIGN KEY (`createdByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;