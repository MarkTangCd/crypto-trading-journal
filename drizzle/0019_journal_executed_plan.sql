ALTER TABLE `journal_entries` ADD `executedPlanId` integer;--> statement-breakpoint
ALTER TABLE `journal_entries` ADD `executedScenarioId` integer;--> statement-breakpoint
CREATE INDEX `journal_entries_executed_plan_idx` ON `journal_entries` (`executedPlanId`);--> statement-breakpoint
CREATE INDEX `journal_entries_executed_scenario_idx` ON `journal_entries` (`executedScenarioId`);