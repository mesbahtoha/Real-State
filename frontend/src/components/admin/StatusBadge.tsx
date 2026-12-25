'use client';

import { Badge } from '@/components/ui/Feedback';
import { useT } from '@/i18n/client';
import { STATUS_LABELS } from '@/lib/constants';
import type { Property } from '@/types/property';

const COLORS: Record<Property['status'], string> = {
  DRAFT: 'bg-sun-light',
  PUBLISHED: 'bg-pond-light',
  SOLD: 'bg-ink text-surface',
  RENTED: 'bg-ink text-surface',
  ARCHIVED: 'bg-mist-deep text-ink-soft',
};

export function StatusBadge({ status }: { status: Property['status'] }) {
  const t = useT();
  return <Badge className={COLORS[status]}>{t(STATUS_LABELS[status])}</Badge>;
}
