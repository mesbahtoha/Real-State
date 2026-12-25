import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';
import { logActivity } from '../../utils/activity';

export const visitService = {
  async create(input: { propertyId?: string; name: string; phone: string; email?: string; preferredDate?: Date; preferredTime?: string; message?: string }) {
    if (input.propertyId) {
      const p = await prisma.property.findUnique({ where: { id: input.propertyId } });
      if (!p) throw AppError.badRequest('Invalid propertyId');
    }
    return prisma.visitRequest.create({
      data: { ...input, email: input.email || undefined },
    });
  },
  async listAdmin(query: { page?: number; limit?: number; status?: string }) {
    const { page, limit, skip } = getPagination(query as any);
    const where: Record<string, any> = {};
    if (query.status) where.status = query.status;
    const [total, rows] = await Promise.all([
      prisma.visitRequest.count({ where }),
      prisma.visitRequest.findMany({
        where, skip, take: limit, orderBy: { createdAt: 'desc' },
        include: { property: { select: { id: true, propertyId: true, title: true, slug: true } } },
      }),
    ]);
    return { rows, page, limit, total };
  },
  async getById(id: string) {
    const row = await prisma.visitRequest.findUnique({ where: { id }, include: { property: true } });
    if (!row) throw AppError.notFound('Visit request not found');
    return row;
  },
  async setStatus(id: string, status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED', adminId?: string) {
    try {
      const row = await prisma.visitRequest.update({ where: { id }, data: { status } });
      await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'VisitRequest', entityId: id, description: `Visit ${status}` });
      return row;
    } catch { throw AppError.notFound('Visit request not found'); }
  },
  async remove(id: string, adminId?: string) {
    try {
      const row = await prisma.visitRequest.delete({ where: { id } });
      await logActivity({ adminId, action: 'DELETE', entity: 'VisitRequest', entityId: id, description: 'Visit request deleted' });
      return row;
    } catch { throw AppError.notFound('Visit request not found'); }
  },
};
