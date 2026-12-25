import { ActivityAction } from '@prisma/client';
import { prisma } from '../config/database';

export async function logActivity(opts: {
  adminId?: string | null;
  action: ActivityAction;
  entity?: string;
  entityId?: string;
  description?: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  try {
    await prisma.activityLog.create({ data: opts });
  } catch {
    // never break main flow because of logging
  }
}
