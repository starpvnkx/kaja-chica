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

export const POCKET_COLOR_TOKENS = ['rose', 'volt', 'white', 'ink'] as const;

export type PocketColorToken = (typeof POCKET_COLOR_TOKENS)[number];

const pocketColorInputSchema = z
  .enum(['rose', 'volt', 'white', 'ink', 'sunglow', 'beer', 'blueberry', 'lime', 'royal', 'coral'])
  .transform((value): PocketColorToken => {
    switch (value) {
      case 'sunglow':
      case 'lime':
        return 'volt';
      case 'beer':
      case 'coral':
        return 'rose';
      case 'blueberry':
      case 'royal':
        return 'ink';
      default:
        return value;
    }
  });

const periodSchema = z.enum(['weekly', 'biweekly', 'monthly']);

const budgetCentsSchema = z
  .number()
  .int('INVALID_BUDGET')
  .min(0, 'INVALID_BUDGET')
  .refine((value) => Number.isSafeInteger(value), 'INVALID_BUDGET')
  .transform((value): Cents => cents(value));

const positiveAmountCentsSchema = z
  .number()
  .int('AMOUNT_MUST_BE_POSITIVE')
  .gt(0, 'AMOUNT_MUST_BE_POSITIVE')
  .refine((value) => Number.isSafeInteger(value), 'INVALID_AMOUNT')
  .transform((value): Cents => cents(value));

const nonNegativeAmountCentsSchema = z
  .number()
  .int('INVALID_AMOUNT')
  .min(0, 'INVALID_AMOUNT')
  .refine((value) => Number.isSafeInteger(value), 'INVALID_AMOUNT')
  .transform((value): Cents => cents(value));

const isoDateSchema = z
  .string()
  .min(1, 'INVALID_DATE')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'INVALID_DATE');

const optionalNoteSchema = z
  .string()
  .trim()
  .max(140)
  .transform((value) => (value.length === 0 ? null : value))
  .nullable()
  .optional();

export const createPocketSchema = z.object({
  name: z.string().trim().min(1, 'INVALID_POCKET_NAME').max(40, 'INVALID_POCKET_NAME'),
  icon: z.enum(POCKET_ICON_IDS),
  color: pocketColorInputSchema,
  budgetCents: budgetCentsSchema,
  period: periodSchema.default('monthly'),
  carryOver: z.boolean().default(false),
});

export const updatePocketSchema = z.object({
  id: z.string().min(1, 'POCKET_NOT_FOUND'),
  name: z.string().trim().min(1, 'INVALID_POCKET_NAME').max(40, 'INVALID_POCKET_NAME').optional(),
  icon: z.enum(POCKET_ICON_IDS).optional(),
  color: pocketColorInputSchema.optional(),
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
  carryOver: z.boolean(),
});

export const createExpenseSchema = z.object({
  amountCents: positiveAmountCentsSchema,
  pocketId: z.string().min(1, 'POCKET_NOT_FOUND'),
  occurredAt: isoDateSchema,
  note: optionalNoteSchema,
});

export const updateTransactionSchema = z.object({
  id: z.string().min(1, 'TRANSACTION_NOT_FOUND'),
  amountCents: positiveAmountCentsSchema.optional(),
  pocketId: z.string().min(1, 'POCKET_NOT_FOUND').optional(),
  occurredAt: isoDateSchema.optional(),
  note: optionalNoteSchema,
});

export const distributeIncomeSchema = z.object({
  totalCents: positiveAmountCentsSchema,
  allocations: z
    .array(
      z.object({
        pocketId: z.string().min(1, 'POCKET_NOT_FOUND'),
        amountCents: nonNegativeAmountCentsSchema,
      }),
    )
    .default([]),
  occurredAt: isoDateSchema,
  note: optionalNoteSchema,
});

const ruleItemSchema = z.object({
  pocketId: z.string().min(1, 'POCKET_NOT_FOUND'),
  percent: z
    .number()
    .int('INVALID_RULE_PERCENTS')
    .min(0, 'INVALID_RULE_PERCENTS')
    .max(100, 'INVALID_RULE_PERCENTS'),
});

export const createDistributionRuleSchema = z.object({
  name: z.string().trim().min(1, 'INVALID_RULE_NAME').max(40, 'INVALID_RULE_NAME'),
  items: z
    .array(ruleItemSchema)
    .min(1, 'EMPTY_ALLOCATIONS')
    .refine(
      (items) => items.reduce((acc, item) => acc + item.percent, 0) === 100,
      'INVALID_RULE_PERCENTS',
    ),
});

export const updateDistributionRuleSchema = z.object({
  id: z.string().min(1, 'RULE_NOT_FOUND'),
  name: z.string().trim().min(1, 'INVALID_RULE_NAME').max(40, 'INVALID_RULE_NAME'),
  items: z
    .array(ruleItemSchema)
    .min(1, 'EMPTY_ALLOCATIONS')
    .refine(
      (items) => items.reduce((acc, item) => acc + item.percent, 0) === 100,
      'INVALID_RULE_PERCENTS',
    ),
});

export const transferBetweenPocketsSchema = z
  .object({
    amountCents: positiveAmountCentsSchema,
    fromPocketId: z.string().min(1, 'POCKET_NOT_FOUND'),
    toPocketId: z.string().min(1, 'POCKET_NOT_FOUND'),
    occurredAt: isoDateSchema,
    note: optionalNoteSchema,
  })
  .refine((data) => data.fromPocketId !== data.toPocketId, {
    message: 'SAME_POCKET_TRANSFER',
    path: ['toPocketId'],
  });

export type CreatePocketInput = z.input<typeof createPocketSchema>;
export type UpdatePocketInput = z.input<typeof updatePocketSchema>;
export type PocketFormValues = z.infer<typeof pocketFormSchema>;

export type CreateExpenseInput = z.input<typeof createExpenseSchema>;
export type UpdateTransactionInput = z.input<typeof updateTransactionSchema>;

export type DistributeIncomeInput = z.input<typeof distributeIncomeSchema>;
export type CreateDistributionRuleInput = z.input<typeof createDistributionRuleSchema>;
export type UpdateDistributionRuleInput = z.input<typeof updateDistributionRuleSchema>;
export type TransferBetweenPocketsInput = z.input<typeof transferBetweenPocketsSchema>;
