PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`pocket_id` text,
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
INSERT INTO `__new_transactions`("id", "type", "amount_cents", "pocket_id", "to_pocket_id", "group_id", "occurred_at", "note", "created_at", "updated_at", "deleted_at") SELECT "id", "type", "amount_cents", "pocket_id", "to_pocket_id", "group_id", "occurred_at", "note", "created_at", "updated_at", "deleted_at" FROM `transactions`;--> statement-breakpoint
DROP TABLE `transactions`;--> statement-breakpoint
ALTER TABLE `__new_transactions` RENAME TO `transactions`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `idx_transactions_pocket_occurred` ON `transactions` (`pocket_id`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `idx_transactions_to_pocket_occurred` ON `transactions` (`to_pocket_id`,`occurred_at`);--> statement-breakpoint
CREATE INDEX `idx_transactions_group_id` ON `transactions` (`group_id`);--> statement-breakpoint
CREATE INDEX `idx_transactions_occurred_at` ON `transactions` (`occurred_at`);