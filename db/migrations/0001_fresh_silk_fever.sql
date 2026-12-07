CREATE TABLE `pockets` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`icon` text NOT NULL,
	`color` text NOT NULL,
	`budget_cents` integer NOT NULL,
	`period` text DEFAULT 'monthly' NOT NULL,
	`carry_over` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`archived_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text
);
--> statement-breakpoint
CREATE INDEX `idx_pockets_sort_order` ON `pockets` (`sort_order`);--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`pocket_id` text NOT NULL,
	`to_pocket_id` text,
	`group_id` text,
	`occurred_at` text NOT NULL,
	`note` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`pocket_id`) REFERENCES `pockets`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`to_pocket_id`) REFERENCES `pockets`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_transactions_pocket_occurred` ON `transactions` (`pocket_id`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `idx_transactions_to_pocket_occurred` ON `transactions` (`to_pocket_id`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `idx_transactions_group_id` ON `transactions` (`group_id`);--> statement-breakpoint
CREATE INDEX `idx_transactions_occurred_at` ON `transactions` (`occurred_at`);