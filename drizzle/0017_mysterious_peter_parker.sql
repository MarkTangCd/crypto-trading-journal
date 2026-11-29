CREATE TABLE `journal_entry_exit_conditions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`entryId` integer NOT NULL,
	`content` text,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `journal_entry_exit_conditions_entry_idx` ON `journal_entry_exit_conditions` (`entryId`);