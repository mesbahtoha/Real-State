'use client';

import { useQuery } from '@tanstack/react-query';
import { homepageService, settingsService, testimonialService, faqService } from '@/services/cms.service';
import { STALE } from '@/lib/constants';

export function useHomepageQuery() {
  return useQuery({ queryKey: ['homepage'], queryFn: homepageService.public, staleTime: STALE.medium });
}
export function useSettingsQuery() {
  return useQuery({ queryKey: ['settings'], queryFn: settingsService.public, staleTime: STALE.long });
}
export function useContactQuery() {
  return useQuery({ queryKey: ['contact'], queryFn: settingsService.contact, staleTime: STALE.long });
}
export function useSocialQuery() {
  return useQuery({ queryKey: ['social'], queryFn: settingsService.social, staleTime: STALE.long });
}
export function useTestimonialsQuery() {
  return useQuery({ queryKey: ['testimonials'], queryFn: testimonialService.list, staleTime: STALE.long });
}
export function useFaqsQuery() {
  return useQuery({ queryKey: ['faqs'], queryFn: faqService.list, staleTime: STALE.long });
}
