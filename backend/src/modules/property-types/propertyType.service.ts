import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { uniqueSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';

export const propertyTypeService = {
  listPublic: () => prisma.propertyType.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
  listAdmin: () => prisma.propertyType.findMany({ orderBy: { createdAt: 'desc' } }),
  async create(input: { name: string; description?: string; isActive?: boolean }, adminId?: string) {
    const slug = await uniqueSlug(input.name, async (s) => !!(await prisma.propertyType.findUnique({ where: { slug: s } })));
    const row = await prisma.propertyType.create({ data: { ...input, slug } });
    await logActivity({ adminId, action: 'CREATE', entity: 'PropertyType', entityId: row.id, description: `Property type created: ${row.name}` });
    return row;
  },
  async update(id: string, input: Partial<{ name: string; description?: string; isActive?: boolean }>, adminId?: string) {
    const existing = await prisma.propertyType.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Property type not found');
    let slug: string | undefined;
    if (input.name && input.name !== existing.name) {
      slug = await uniqueSlug(input.name, async (s) => !!(await prisma.propertyType.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    const row = await prisma.propertyType.update({ where: { id }, data: { ...input, ...(slug ? { slug } : {}) } });
    await logActivity({ adminId, action: 'UPDATE', entity: 'PropertyType', entityId: id, description: `Property type updated: ${row.name}` });
    return row;
  },
  async remove(id: string, adminId?: string) {
    const count = await prisma.property.count({ where: { propertyTypeId: id } });
    if (count > 0) throw AppError.badRequest('Cannot delete property type with properties.');
    try {
      const row = await prisma.propertyType.delete({ where: { id } });
      await logActivity({ adminId, action: 'DELETE', entity: 'PropertyType', entityId: id, description: `Property type deleted: ${row.name}` });
      return row;
    } catch { throw AppError.notFound('Property type not found'); }
  },
};
