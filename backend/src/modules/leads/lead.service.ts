import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';
import { logActivity } from '../../utils/activity';

export const leadService = {
  async create(input: { propertyId?: string; name: string; phone: string; email?: string; message?: string; source?: string }) {
    if (input.propertyId) {
      const p = await prisma.property.findUnique({ where: { id: input.propertyId } });
      if (!p) throw AppError.badRequest('Invalid propertyId');
    }
    return prisma.lead.create({
      data: {
        propertyId: input.propertyId,
        name: input.name,
        phone: input.phone,
        email: input.email || undefined,
        message: input.message,
        source: input.source,
      },
    });
  },
  async whatsappClick(propertyId?: string) {
    if (propertyId) {
      const p = await prisma.property.findUnique({ where: { id: propertyId } });
      if (!p) throw AppError.badRequest('Invalid propertyId');
    }
    // Record a lightweight lead-like event without PII
    return prisma.lead.create({
      data: { name: 'WhatsApp Click', phone: 'N/A', propertyId, whatsappClicked: true, source: 'whatsapp' },
    });
  },
  async listAdmin(query: { page?: number; limit?: number; status?: string; propertyId?: string }) {
    const { page, limit, skip } = getPagination(query as any);
    const where: Record<string, any> = {};
    if (query.status) where.status = query.status;
    if (query.propertyId) where.propertyId = query.propertyId;
    const [total, rows] = await Promise.all([
      prisma.lead.count({ where }),
      prisma.lead.findMany({
        where, skip, take: limit, orderBy: { createdAt: 'desc' },
        include: { property: { select: { id: true, propertyId: true, title: true, slug: true } } },
      }),
    ]);
    return { rows, page, limit, total };
  },
  async getById(id: string) {
    const lead = await prisma.lead.findUnique({ where: { id }, include: { property: true } });
    if (!lead) throw AppError.notFound('Lead not found');
    return lead;
  },
  async setStatus(id: string, status: 'NEW' | 'CONTACTED' | 'INTERESTED' | 'FOLLOW_UP' | 'CLOSED' | 'CANCELLED', adminId?: string) {
    try {
      const lead = await prisma.lead.update({ where: { id }, data: { status } });
      await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'Lead', entityId: id, description: `Lead status → ${status}` });
      return lead;
    } catch { throw AppError.notFound('Lead not found'); }
  },
  async remove(id: string, adminId?: string) {
    try {
      const lead = await prisma.lead.delete({ where: { id } });
      await logActivity({ adminId, action: 'DELETE', entity: 'Lead', entityId: id, description: 'Lead deleted' });
      return lead;
    } catch { throw AppError.notFound('Lead not found'); }
  },
};
