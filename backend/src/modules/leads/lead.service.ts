import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';
import { logActivity } from '../../utils/activity';
import { assertPublicProperty } from '../properties/property.service';
import type { CreateLeadInput } from './lead.validation';

export const leadService = {
  async create(input: CreateLeadInput) {
    if (input.propertyId) await assertPublicProperty(input.propertyId);
    const lead = await prisma.lead.create({ data: input });
    // The visitor only needs a receipt, not the stored row.
    return { id: lead.id, createdAt: lead.createdAt };
  },
  async whatsappClick(propertyId?: string | null) {
    if (propertyId) await assertPublicProperty(propertyId);
    // Recorded without personal data; it shows which listings start chats.
    const lead = await prisma.lead.create({
      data: { name: 'WhatsApp click', phone: 'N/A', propertyId, whatsappClicked: true, source: 'whatsapp' },
    });
    return { id: lead.id };
  },
  async listAdmin(query: { page?: number; limit?: number; status?: string; propertyId?: string }) {
    const { page, limit, skip } = getPagination(query);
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
    const lead = await prisma.lead.update({ where: { id }, data: { status } });
    await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'Lead', entityId: id, description: `Lead status → ${status}` });
    return lead;
  },
  async remove(id: string, adminId?: string) {
    await prisma.lead.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'Lead', entityId: id, description: 'Lead deleted' });
  },
};
