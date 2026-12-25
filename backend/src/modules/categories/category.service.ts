import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';
import { toSlug, uniqueSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';

const includeCount = { _count: { select: { properties: true } } } as const;

export const categoryService = {
  async listPublic() {
    return prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, include: includeCount });
  },
  async listAdmin(query: { page?: number; limit?: number; isActive?: string }) {
    const { page, limit, skip } = getPagination(query as any);
    const where: Record<string, any> = {};
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';
    const [total, rows] = await Promise.all([
      prisma.category.count({ where }),
      prisma.category.findMany({ where, skip, take: limit, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }], include: includeCount }),
    ]);
    return { rows, page, limit, total };
  },
  async getBySlug(slug: string) {
    const cat = await prisma.category.findUnique({ where: { slug }, include: includeCount });
    if (!cat) throw AppError.notFound('Category not found');
    return cat;
  },
  async create(input: { name: string; description?: string; imageUrl?: string; isActive?: boolean; sortOrder?: number }, adminId?: string) {
    const slug = await uniqueSlug(input.name, async (s) => !!(await prisma.category.findUnique({ where: { slug: s } })));
    const cat = await prisma.category.create({ data: { ...input, imageUrl: input.imageUrl || undefined, slug } });
    await logActivity({ adminId, action: 'CREATE', entity: 'Category', entityId: cat.id, description: `Category created: ${cat.name}` });
    return cat;
  },
  async update(id: string, input: Partial<{ name: string; description?: string; imageUrl?: string; isActive?: boolean; sortOrder?: number }>, adminId?: string) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Category not found');
    let slug: string | undefined;
    if (input.name && input.name !== existing.name) {
      slug = await uniqueSlug(input.name, async (s) => !!(await prisma.category.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    const cat = await prisma.category.update({ where: { id }, data: { ...input, imageUrl: input.imageUrl || undefined, ...(slug ? { slug } : {}) } });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Category', entityId: id, description: `Category updated: ${cat.name}` });
    return cat;
  },
  async remove(id: string, adminId?: string) {
    const count = await prisma.property.count({ where: { categoryId: id } });
    if (count > 0) throw AppError.badRequest('Cannot delete category with properties. Reassign properties first.');
    try {
      const cat = await prisma.category.delete({ where: { id } });
      await logActivity({ adminId, action: 'DELETE', entity: 'Category', entityId: id, description: `Category deleted: ${cat.name}` });
      return cat;
    } catch { throw AppError.notFound('Category not found'); }
  },
  async toggle(id: string, adminId?: string) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Category not found');
    const cat = await prisma.category.update({ where: { id }, data: { isActive: !existing.isActive } });
    await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'Category', entityId: id, description: `Category ${cat.isActive ? 'enabled' : 'disabled'}: ${cat.name}` });
    return cat;
  },
  async propertiesBySlug(slug: string, query: { page?: number; limit?: number }) {
    const cat = await prisma.category.findUnique({ where: { slug } });
    if (!cat) throw AppError.notFound('Category not found');
    const { page, limit, skip } = getPagination(query as any);
    const where = { categoryId: cat.id, status: 'PUBLISHED' as const };
    const [total, rows] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where, skip, take: limit, orderBy: { createdAt: 'desc' },
        include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 }, category: true, propertyType: true },
      }),
    ]);
    return { category: cat, rows, page, limit, total };
  },
};

export { toSlug };
