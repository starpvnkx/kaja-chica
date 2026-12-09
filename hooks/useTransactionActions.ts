import { useCallback } from 'react';

import { db } from '@/db/client';
import type {
  CreateExpenseInput,
  DistributeIncomeInput,
  TransferBetweenPocketsInput,
  UpdateTransactionInput,
} from '@/domain/schemas';
import { createExpense } from '@/services/createExpense';
import { deleteTransaction } from '@/services/deleteTransaction';
import { distributeIncome } from '@/services/distributeIncome';
import { transferBetweenPockets } from '@/services/transferBetweenPockets';
import { undoTransactionGroup } from '@/services/undoTransactionGroup';
import { updateTransaction } from '@/services/updateTransaction';

import { useAction } from './useAction';

export function useCreateExpense() {
  const action = useCallback((input: CreateExpenseInput) => createExpense(db, input), []);
  return useAction(action);
}

export function useDistributeIncome() {
  const action = useCallback((input: DistributeIncomeInput) => distributeIncome(db, input), []);
  return useAction(action);
}

export function useTransferBetweenPockets() {
  const action = useCallback(
    (input: TransferBetweenPocketsInput) => transferBetweenPockets(db, input),
    [],
  );
  return useAction(action);
}

export function useUndoTransactionGroup() {
  const action = useCallback((groupId: string) => undoTransactionGroup(db, groupId), []);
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
