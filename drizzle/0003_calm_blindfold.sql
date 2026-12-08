CREATE TABLE `portal_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(200) NOT NULL,
	`category` varchar(100) NOT NULL,
	`description` text,
	`version` varchar(40),
	`originalFileName` varchar(255) NOT NULL,
	`storageKey` varchar(1000) NOT NULL,
	`mimeType` varchar(160) NOT NULL,
	`fileSizeBytes` int NOT NULL,
	`status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`createdByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portal_documents_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_documents_storageKey_unique` UNIQUE(`storageKey`)
);
--> statement-breakpoint
ALTER TABLE `portal_documents` ADD CONSTRAINT `portal_documents_createdByUserId_users_id_fk` FOREIGN KEY (`createdByUserId`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;