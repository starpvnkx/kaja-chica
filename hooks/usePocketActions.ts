import { useCallback } from 'react';

import { db } from '@/db/client';
import type { CreatePocketInput, UpdatePocketInput } from '@/domain/schemas';
import { archivePocket } from '@/services/archivePocket';
import { createPocket } from '@/services/createPocket';
import { deletePocket } from '@/services/deletePocket';
import { updatePocket } from '@/services/updatePocket';

import { useAction } from './useAction';

export function useCreatePocket() {
  const action = useCallback((input: CreatePocketInput) => createPocket(db, input), []);
  return useAction(action);
}

export function useUpdatePocket() {
  const action = useCallback((input: UpdatePocketInput) => updatePocket(db, input), []);
  return useAction(action);
}

export function useArchivePocket() {
  const action = useCallback((id: string) => archivePocket(db, id), []);
  return useAction(action);
}

export function useDeletePocket() {
  const action = useCallback((id: string) => deletePocket(db, id), []);
  return useAction(action);
}
