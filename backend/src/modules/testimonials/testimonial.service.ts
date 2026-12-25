import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

export const testimonialService = {
  listPublic: () => prisma.testimonial.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
  listAdmin: () => prisma.testimonial.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
  create: (input: Record<string, any>) => prisma.testimonial.create({ data: { ...input, imageUrl: input.imageUrl || undefined } as any }),
  async update(id: string, input: Record<string, any>) {
    try {
      return await prisma.testimonial.update({ where: { id }, data: input });
    } catch { throw AppError.notFound('Testimonial not found'); }
  },
  async remove(id: string) {
    try {
      return await prisma.testimonial.delete({ where: { id } });
    } catch { throw AppError.notFound('Testimonial not found'); }
  },
  async toggle(id: string) {
    const t = await prisma.testimonial.findUnique({ where: { id } });
    if (!t) throw AppError.notFound('Testimonial not found');
    return prisma.testimonial.update({ where: { id }, data: { isActive: !t.isActive } });
  },
};
