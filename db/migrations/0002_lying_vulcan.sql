CREATE TABLE `distribution_rule_items` (
	`rule_id` text NOT NULL,
	`pocket_id` text NOT NULL,
	`percent` integer NOT NULL,
	PRIMARY KEY(`rule_id`, `pocket_id`),
	FOREIGN KEY (`rule_id`) REFERENCES `distribution_rules`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pocket_id`) REFERENCES `pockets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_distribution_rule_items_rule` ON `distribution_rule_items` (`rule_id`);--> statement-breakpoint
CREATE TABLE `distribution_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text
);
