import { prisma } from '../../config/database';
import { getPagination } from '../../utils/pagination';

export const activityService = {
  async list(query: {
    page?: number; limit?: number; adminId?: string; action?: string;
    entity?: string; entityId?: string; dateFrom?: Date; dateTo?: Date;
  }) {
    const { page, limit, skip } = getPagination(query);
    const where: Record<string, any> = {};
    if (query.adminId) where.adminId = query.adminId;
    if (query.action) where.action = query.action;
    if (query.entity) where.entity = query.entity;
    if (query.entityId) where.entityId = query.entityId;
    if (query.dateFrom || query.dateTo) {
      where.createdAt = {};
      if (query.dateFrom) where.createdAt.gte = query.dateFrom;
      if (query.dateTo) where.createdAt.lte = query.dateTo;
    }
    const [total, rows] = await Promise.all([
      prisma.activityLog.count({ where }),
      prisma.activityLog.findMany({
        where, skip, take: limit, orderBy: { createdAt: 'desc' },
        include: { admin: { select: { id: true, name: true, email: true } } },
      }),
    ]);
    return { rows, page, limit, total };
  },
};
