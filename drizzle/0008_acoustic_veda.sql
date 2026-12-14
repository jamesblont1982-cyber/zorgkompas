CREATE TABLE `employee_password_resets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`accountId` int NOT NULL,
	`tokenHash` varchar(128) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `employee_password_resets_id` PRIMARY KEY(`id`),
	CONSTRAINT `employee_password_resets_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
ALTER TABLE `employee_password_resets` ADD CONSTRAINT `employee_password_resets_accountId_employee_accounts_id_fk` FOREIGN KEY (`accountId`) REFERENCES `employee_accounts`(`id`) ON DELETE cascade ON UPDATE no action;