import { z } from 'zod';

import { type Cents, cents, toCents } from './money';

export const POCKET_ICON_IDS = [
  'utensils',
  'bus',
  'sparkles',
  'piggy-bank',
  'home',
  'shopping-bag',
  'heart',
  'coffee',
  'smartphone',
  'zap',
  'gift',
  'briefcase',
] as const;

export type PocketIconId = (typeof POCKET_ICON_IDS)[number];

export const POCKET_COLOR_TOKENS = ['lime', 'royal', 'coral', 'white'] as const;

export type PocketColorToken = (typeof POCKET_COLOR_TOKENS)[number];

const periodSchema = z.enum(['weekly', 'monthly']);

const budgetCentsSchema = z
  .number()
  .int('INVALID_BUDGET')
  .min(0, 'INVALID_BUDGET')
  .refine((value) => Number.isSafeInteger(value), 'INVALID_BUDGET')
  .transform((value): Cents => cents(value));

export const createPocketSchema = z.object({
  name: z.string().trim().min(1, 'INVALID_POCKET_NAME').max(40, 'INVALID_POCKET_NAME'),
  icon: z.enum(POCKET_ICON_IDS),
  color: z.enum(POCKET_COLOR_TOKENS),
  budgetCents: budgetCentsSchema,
  period: periodSchema.default('monthly'),
  carryOver: z.boolean().default(false),
});

export const updatePocketSchema = z.object({
  id: z.string().min(1, 'POCKET_NOT_FOUND'),
  name: z.string().trim().min(1, 'INVALID_POCKET_NAME').max(40, 'INVALID_POCKET_NAME').optional(),
  icon: z.enum(POCKET_ICON_IDS).optional(),
  color: z.enum(POCKET_COLOR_TOKENS).optional(),
  budgetCents: budgetCentsSchema.optional(),
  period: periodSchema.optional(),
  carryOver: z.boolean().optional(),
});

export const pocketFormSchema = z.object({
  name: z.string().trim().min(1, 'INVALID_POCKET_NAME').max(40, 'INVALID_POCKET_NAME'),
  budgetInput: z
    .string()
    .trim()
    .min(1, 'INVALID_BUDGET')
    .refine((value) => {
      try {
        toCents(value);
        return true;
      } catch {
        return false;
      }
    }, 'INVALID_BUDGET'),
  icon: z.enum(POCKET_ICON_IDS),
  color: z.enum(POCKET_COLOR_TOKENS),
  period: periodSchema,
});

export type CreatePocketInput = z.input<typeof createPocketSchema>;
export type UpdatePocketInput = z.input<typeof updatePocketSchema>;
export type PocketFormValues = z.infer<typeof pocketFormSchema>;
