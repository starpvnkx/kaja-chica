import { useCallback } from 'react';

import { db } from '@/db/client';
import type { CreateDistributionRuleInput, UpdateDistributionRuleInput } from '@/domain/schemas';
import { createDistributionRule } from '@/services/createDistributionRule';
import { deleteDistributionRule } from '@/services/deleteDistributionRule';
import { updateDistributionRule } from '@/services/updateDistributionRule';

import { useAction } from './useAction';

export function useCreateDistributionRule() {
  const action = useCallback(
    (input: CreateDistributionRuleInput) => createDistributionRule(db, input),
    [],
  );
  return useAction(action);
}

export function useUpdateDistributionRule() {
  const action = useCallback(
    (input: UpdateDistributionRuleInput) => updateDistributionRule(db, input),
    [],
  );
  return useAction(action);
}

export function useDeleteDistributionRule() {
  const action = useCallback((id: string) => deleteDistributionRule(db, id), []);
  return useAction(action);
}
