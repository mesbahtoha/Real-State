import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PUBLIC_PROPERTY_STATUSES } from '../../config/constants';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';
import { uniqueSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';
import { publicListInclude } from '../properties/property.service';

type CategoryInput = {
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  isActive?: boolean;
  sortOrder?: number;
};

const visible = { status: { in: [...PUBLIC_PROPERTY_STATUSES] } } satisfies Prisma.PropertyWhereInput;
const totalCount = { _count: { select: { properties: true } } } as const;
const visibleCount = { _count: { select: { properties: { where: visible } } } } as const;

export const categoryService = {
  listPublic: () =>
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: visibleCount,
    }),

  async listAdmin(query: { page?: number; limit?: number; isActive?: string }) {
    const { page, limit, skip } = getPagination(query);
    const where: Prisma.CategoryWhereInput = {};
    if (query.isActive !== undefined) where.isActive = query.isActive === 'true';
    const [total, rows] = await Promise.all([
      prisma.category.count({ where }),
      prisma.category.findMany({
        where, skip, take: limit, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }], include: totalCount,
      }),
    ]);
    return { rows, page, limit, total };
  },

  async getBySlug(slug: string) {
    const cat = await prisma.category.findFirst({ where: { slug, isActive: true }, include: visibleCount });
    if (!cat) throw AppError.notFound('Category not found');
    return cat;
  },

  async propertiesBySlug(slug: string, query: { page?: number; limit?: number }) {
    const cat = await prisma.category.findFirst({ where: { slug, isActive: true } });
    if (!cat) throw AppError.notFound('Category not found');
    const { page, limit, skip } = getPagination(query);
    const where = { categoryId: cat.id, ...visible };
    const [total, rows] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, include: publicListInclude }),
    ]);
    return { rows, page, limit, total };
  },

  async create(input: CategoryInput, adminId?: string) {
    const slug = await uniqueSlug(input.name, async (s) => !!(await prisma.category.findUnique({ where: { slug: s } })));
    const cat = await prisma.category.create({ data: { ...input, slug } });
    await logActivity({ adminId, action: 'CREATE', entity: 'Category', entityId: cat.id, description: `Category created: ${cat.name}` });
    return cat;
  },

  async update(id: string, input: Partial<CategoryInput>, adminId?: string) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Category not found');
    let slug: string | undefined;
    if (input.name && input.name !== existing.name) {
      slug = await uniqueSlug(input.name, async (s) => !!(await prisma.category.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    const cat = await prisma.category.update({ where: { id }, data: { ...input, slug } });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Category', entityId: id, description: `Category updated: ${cat.name}` });
    return cat;
  },

  async remove(id: string, adminId?: string) {
    const count = await prisma.property.count({ where: { categoryId: id } });
    if (count > 0) throw AppError.badRequest('This category still has listings. Move them to another category first.');
    const cat = await prisma.category.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'Category', entityId: id, description: `Category deleted: ${cat.name}` });
  },

  async toggle(id: string, adminId?: string) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Category not found');
    const cat = await prisma.category.update({ where: { id }, data: { isActive: !existing.isActive } });
    await logActivity({ adminId, action: 'STATUS_CHANGE', entity: 'Category', entityId: id, description: `Category ${cat.isActive ? 'enabled' : 'disabled'}: ${cat.name}` });
    return cat;
  },
};
