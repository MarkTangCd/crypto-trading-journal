CREATE TABLE `ltar_records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`market` text NOT NULL,
	`tradingDay` text NOT NULL,
	`rotationFactor` text,
	`rotationFactorValue` integer,
	`rangeExtension` text,
	`tails` text,
	`compositeDay` text,
	`overallIntent` text,
	`intentComment` text,
	`dayVolume` real,
	`dayVolumeTrend` text,
	`auctionAvgVolume` real,
	`auctionAvgVolumeTrend` text,
	`vaPosition` text,
	`vah` real,
	`poc` real,
	`val` real,
	`vaWidth` text,
	`performanceComment` text,
	`expectation` text,
	`expectationVerdict` text,
	`chartImageIds` text DEFAULT '[]' NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT "ltar_records_rotation_factor_check" CHECK("ltar_records"."rotationFactor" is null or "ltar_records"."rotationFactor" in ('buyer', 'seller', 'none')),
	CONSTRAINT "ltar_records_range_extension_check" CHECK("ltar_records"."rangeExtension" is null or "ltar_records"."rangeExtension" in ('buyer', 'seller', 'none')),
	CONSTRAINT "ltar_records_tails_check" CHECK("ltar_records"."tails" is null or "ltar_records"."tails" in ('buyer', 'seller', 'none')),
	CONSTRAINT "ltar_records_composite_day_check" CHECK("ltar_records"."compositeDay" is null or "ltar_records"."compositeDay" in ('buyer', 'seller', 'none')),
	CONSTRAINT "ltar_records_overall_intent_check" CHECK("ltar_records"."overallIntent" is null or "ltar_records"."overallIntent" in ('higher', 'lower', 'neutral')),
	CONSTRAINT "ltar_records_day_volume_trend_check" CHECK("ltar_records"."dayVolumeTrend" is null or "ltar_records"."dayVolumeTrend" in ('higher', 'lower', 'unchanged')),
	CONSTRAINT "ltar_records_auction_avg_volume_trend_check" CHECK("ltar_records"."auctionAvgVolumeTrend" is null or "ltar_records"."auctionAvgVolumeTrend" in ('higher', 'lower', 'unchanged')),
	CONSTRAINT "ltar_records_va_position_check" CHECK("ltar_records"."vaPosition" is null or "ltar_records"."vaPosition" in ('higher', 'overlap_higher', 'lower', 'overlap_lower', 'unchanged')),
	CONSTRAINT "ltar_records_va_width_check" CHECK("ltar_records"."vaWidth" is null or "ltar_records"."vaWidth" in ('wider', 'average', 'narrower')),
	CONSTRAINT "ltar_records_expectation_verdict_check" CHECK("ltar_records"."expectationVerdict" is null or "ltar_records"."expectationVerdict" in ('fulfilled', 'partial', 'failed'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ltar_records_user_market_day_unique` ON `ltar_records` (`userId`,`market`,`tradingDay`);--> statement-breakpoint
CREATE INDEX `ltar_records_user_day_idx` ON `ltar_records` (`userId`,`tradingDay`);--> statement-breakpoint
CREATE TABLE `plugin_settings` (
	`userId` integer PRIMARY KEY NOT NULL,
	`enabledPluginIds` text DEFAULT '[]' NOT NULL,
	`updatedAt` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_images` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`ownerKind` text NOT NULL,
	`ownerId` integer NOT NULL,
	`sha256` text NOT NULL,
	`mime` text NOT NULL,
	`size` integer NOT NULL,
	`bytes` blob NOT NULL,
	`createdAt` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT "images_mime_check" CHECK("__new_images"."mime" in ('image/png', 'image/jpeg', 'image/webp', 'image/gif')),
	CONSTRAINT "images_owner_kind_check" CHECK("__new_images"."ownerKind" in ('plan', 'journal_entry', 'setup', 'ltar_record'))
);
--> statement-breakpoint
INSERT INTO `__new_images`("id", "userId", "ownerKind", "ownerId", "sha256", "mime", "size", "bytes", "createdAt") SELECT "id", "userId", "ownerKind", "ownerId", "sha256", "mime", "size", "bytes", "createdAt" FROM `images`;--> statement-breakpoint
DROP TABLE `images`;--> statement-breakpoint
ALTER TABLE `__new_images` RENAME TO `images`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `images_owner_sha_unique` ON `images` (`ownerKind`,`ownerId`,`sha256`);--> statement-breakpoint
CREATE INDEX `images_user_idx` ON `images` (`userId`);