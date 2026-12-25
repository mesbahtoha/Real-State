import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { logActivity } from '../../utils/activity';

const order = [{ sortOrder: 'asc' }, { createdAt: 'desc' }] satisfies Prisma.TestimonialOrderByWithRelationInput[];

export const testimonialService = {
  listPublic: () => prisma.testimonial.findMany({ where: { isActive: true }, orderBy: order }),
  listAdmin: () => prisma.testimonial.findMany({ orderBy: order }),

  async create(input: Prisma.TestimonialCreateInput, adminId?: string) {
    const row = await prisma.testimonial.create({ data: input });
    await logActivity({ adminId, action: 'CREATE', entity: 'Testimonial', entityId: row.id, description: `Testimonial created: ${row.name}` });
    return row;
  },
  async update(id: string, input: Prisma.TestimonialUpdateInput, adminId?: string) {
    const row = await prisma.testimonial.update({ where: { id }, data: input });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Testimonial', entityId: id, description: `Testimonial updated: ${row.name}` });
    return row;
  },
  async remove(id: string, adminId?: string) {
    const row = await prisma.testimonial.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'Testimonial', entityId: id, description: `Testimonial deleted: ${row.name}` });
  },
  async toggle(id: string, adminId?: string) {
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Testimonial not found');
    const row = await prisma.testimonial.update({ where: { id }, data: { isActive: !existing.isActive } });
    await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'Testimonial', entityId: id, description: `Testimonial ${row.isActive ? 'shown' : 'hidden'}: ${row.name}` });
    return row;
  },
};
