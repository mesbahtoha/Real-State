import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

export const faqService = {
  listPublic: () => prisma.fAQ.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
  listAdmin: () => prisma.fAQ.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
  create: (input: Record<string, any>) => prisma.fAQ.create({ data: input as any }),
  async update(id: string, input: Record<string, any>) {
    try {
      return await prisma.fAQ.update({ where: { id }, data: input });
    } catch { throw AppError.notFound('FAQ not found'); }
  },
  async remove(id: string) {
    try {
      return await prisma.fAQ.delete({ where: { id } });
    } catch { throw AppError.notFound('FAQ not found'); }
  },
  async toggle(id: string) {
    const f = await prisma.fAQ.findUnique({ where: { id } });
    if (!f) throw AppError.notFound('FAQ not found');
    return prisma.fAQ.update({ where: { id }, data: { isActive: !f.isActive } });
  },
};
