import { Badge } from '@/components/ui/Feedback';
import { STATUS_LABELS } from '@/lib/constants';
import type { Property } from '@/types/property';

const COLORS: Record<Property['status'], string> = {
  DRAFT: 'bg-sun-light',
  PUBLISHED: 'bg-pond-light',
  SOLD: 'bg-ink text-white',
  RENTED: 'bg-ink text-white',
  ARCHIVED: 'bg-mist-deep text-ink-soft',
};

export function StatusBadge({ status }: { status: Property['status'] }) {
  return <Badge className={COLORS[status]}>{STATUS_LABELS[status]}</Badge>;
}
