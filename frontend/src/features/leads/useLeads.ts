'use client';

import { useMutation } from '@tanstack/react-query';
import { leadService, visitService } from '@/services/lead.service';

export function useCreateLeadMutation() {
  return useMutation({ mutationFn: leadService.submit });
}
export function useCreateVisitMutation() {
  return useMutation({ mutationFn: visitService.submit });
}
