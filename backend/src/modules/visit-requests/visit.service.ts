import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';
import { logActivity } from '../../utils/activity';
import { assertPublicProperty } from '../properties/property.service';
import type { CreateVisitInput } from './visit.validation';

export const visitService = {
  async create(input: CreateVisitInput) {
    if (input.propertyId) await assertPublicProperty(input.propertyId);
    const row = await prisma.visitRequest.create({ data: input });
    return { id: row.id, createdAt: row.createdAt };
  },
  async listAdmin(query: { page?: number; limit?: number; status?: string }) {
    const { page, limit, skip } = getPagination(query);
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
    const row = await prisma.visitRequest.update({ where: { id }, data: { status } });
    await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'VisitRequest', entityId: id, description: `Visit ${status}` });
    return row;
  },
  async remove(id: string, adminId?: string) {
    await prisma.visitRequest.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'VisitRequest', entityId: id, description: 'Visit request deleted' });
  },
};
