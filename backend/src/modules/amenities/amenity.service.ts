import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { uniqueSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';

export const amenityService = {
  listPublic: () => prisma.amenity.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
  listAdmin: () => prisma.amenity.findMany({ orderBy: { createdAt: 'desc' } }),
  async create(input: { name: string; icon?: string; isActive?: boolean }, adminId?: string) {
    const slug = await uniqueSlug(input.name, async (s) => !!(await prisma.amenity.findUnique({ where: { slug: s } })));
    const row = await prisma.amenity.create({ data: { ...input, slug } });
    await logActivity({ adminId, action: 'CREATE', entity: 'Amenity', entityId: row.id, description: `Amenity created: ${row.name}` });
    return row;
  },
  async update(id: string, input: Partial<{ name: string; icon?: string; isActive?: boolean }>, adminId?: string) {
    const existing = await prisma.amenity.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Amenity not found');
    let slug: string | undefined;
    if (input.name && input.name !== existing.name) {
      slug = await uniqueSlug(input.name, async (s) => !!(await prisma.amenity.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    const row = await prisma.amenity.update({ where: { id }, data: { ...input, ...(slug ? { slug } : {}) } });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Amenity', entityId: id, description: `Amenity updated: ${row.name}` });
    return row;
  },
  async remove(id: string, adminId?: string) {
    try {
      const row = await prisma.amenity.delete({ where: { id } });
      await logActivity({ adminId, action: 'DELETE', entity: 'Amenity', entityId: id, description: `Amenity deleted: ${row.name}` });
      return row;
    } catch { throw AppError.notFound('Amenity not found'); }
  },
};
