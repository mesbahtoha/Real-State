'use client';

import { useEffect } from 'react';
import { propertyService } from '@/services/property.service';

export function TrackView({ propertyId }: { propertyId: string }) {
  useEffect(() => {
    propertyService.recordView(propertyId);
  }, [propertyId]);
  return null;
}
