import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { logActivity } from '../../utils/activity';

const order = [{ sortOrder: 'asc' }, { createdAt: 'desc' }] satisfies Prisma.FAQOrderByWithRelationInput[];

export const faqService = {
  listPublic: () => prisma.fAQ.findMany({ where: { isActive: true }, orderBy: order }),
  listAdmin: () => prisma.fAQ.findMany({ orderBy: order }),

  async create(input: Prisma.FAQCreateInput, adminId?: string) {
    const row = await prisma.fAQ.create({ data: input });
    await logActivity({ adminId, action: 'CREATE', entity: 'FAQ', entityId: row.id, description: `FAQ created: ${row.question}` });
    return row;
  },
  async update(id: string, input: Prisma.FAQUpdateInput, adminId?: string) {
    const row = await prisma.fAQ.update({ where: { id }, data: input });
    await logActivity({ adminId, action: 'UPDATE', entity: 'FAQ', entityId: id, description: `FAQ updated: ${row.question}` });
    return row;
  },
  async remove(id: string, adminId?: string) {
    const row = await prisma.fAQ.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'FAQ', entityId: id, description: `FAQ deleted: ${row.question}` });
  },
  async toggle(id: string, adminId?: string) {
    const existing = await prisma.fAQ.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('FAQ not found');
    const row = await prisma.fAQ.update({ where: { id }, data: { isActive: !existing.isActive } });
    await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'FAQ', entityId: id, description: `FAQ ${row.isActive ? 'shown' : 'hidden'}: ${row.question}` });
    return row;
  },
};
