CREATE TABLE `m365_connections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tenantId` varchar(128) NOT NULL,
	`homeAccountId` varchar(255) NOT NULL,
	`microsoftObjectId` varchar(128) NOT NULL,
	`email` varchar(320) NOT NULL,
	`displayName` varchar(320),
	`status` enum('active','error','disconnected') NOT NULL DEFAULT 'active',
	`lastSuccessfulAt` timestamp,
	`lastTokenRefreshAt` timestamp,
	`lastErrorCode` varchar(80),
	`lastErrorAt` timestamp,
	`disconnectedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `m365_connections_id` PRIMARY KEY(`id`),
	CONSTRAINT `m365_connections_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `m365_oauth_states` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stateHash` varchar(128) NOT NULL,
	`nonceHash` varchar(128) NOT NULL,
	`pkceCiphertext` text NOT NULL,
	`pkceIv` varchar(128) NOT NULL,
	`pkceAuthTag` varchar(128) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `m365_oauth_states_id` PRIMARY KEY(`id`),
	CONSTRAINT `m365_oauth_states_stateHash_unique` UNIQUE(`stateHash`)
);
--> statement-breakpoint
CREATE TABLE `m365_token_caches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`connectionId` int NOT NULL,
	`ciphertext` text NOT NULL,
	`iv` varchar(128) NOT NULL,
	`authTag` varchar(128) NOT NULL,
	`keyVersion` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `m365_token_caches_id` PRIMARY KEY(`id`),
	CONSTRAINT `m365_token_caches_connectionId_unique` UNIQUE(`connectionId`)
);
--> statement-breakpoint
ALTER TABLE `m365_connections` ADD CONSTRAINT `m365_connections_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `m365_oauth_states` ADD CONSTRAINT `m365_oauth_states_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `m365_token_caches` ADD CONSTRAINT `m365_token_caches_connectionId_m365_connections_id_fk` FOREIGN KEY (`connectionId`) REFERENCES `m365_connections`(`id`) ON DELETE cascade ON UPDATE no action;