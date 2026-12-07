import { useCallback } from 'react';

import { db } from '@/db/client';
import type { CreateExpenseInput, UpdateTransactionInput } from '@/domain/schemas';
import { createExpense } from '@/services/createExpense';
import { deleteTransaction } from '@/services/deleteTransaction';
import { updateTransaction } from '@/services/updateTransaction';

import { useAction } from './useAction';

export function useCreateExpense() {
  const action = useCallback((input: CreateExpenseInput) => createExpense(db, input), []);
  return useAction(action);
}

export function useUpdateTransaction() {
  const action = useCallback((input: UpdateTransactionInput) => updateTransaction(db, input), []);
  return useAction(action);
}

export function useDeleteTransaction() {
  const action = useCallback((id: string) => deleteTransaction(db, id), []);
  return useAction(action);
}
