import crypto from 'crypto';
import { Prisma, PropertyStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { PUBLIC_PROPERTY_STATUSES } from '../../config/constants';
import { AppError } from '../../utils/AppError';
import { deleteImageFile } from '../../utils/storage';
import { getPagination } from '../../utils/pagination';
import { uniqueSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';
import type {
  AdminPropertyQuery,
  CreatePropertyInput,
  PublicPropertyQuery,
  UpdatePropertyInput,
} from './property.validation';

// The cover image always comes first, then the order set by the admin.
const imageOrder = [
  { isPrimary: 'desc' },
  { sortOrder: 'asc' },
  { createdAt: 'asc' },
] satisfies Prisma.PropertyImageOrderByWithRelationInput[];

const areaInclude = {
  include: { upazila: { include: { district: { include: { division: true } } } } },
} as const;

const detailInclude = {
  category: true,
  propertyType: true,
  area: areaInclude,
  images: { orderBy: imageOrder },
  amenities: { include: { amenity: true } },
} satisfies Prisma.PropertyInclude;

export const publicListInclude = {
  category: true,
  propertyType: true,
  area: areaInclude,
  images: { orderBy: imageOrder, take: 1 },
} satisfies Prisma.PropertyInclude;

const adminListInclude = {
  ...publicListInclude,
  _count: { select: { views: true, leads: true } },
} satisfies Prisma.PropertyInclude;

const PUBLIC = { in: [...PUBLIC_PROPERTY_STATUSES] };

function buildSort(sort: PublicPropertyQuery['sort']): Prisma.PropertyOrderByWithRelationInput[] {
  // id is the tie-breaker: without it equal rows can repeat or vanish between pages.
  const last: Prisma.PropertyOrderByWithRelationInput = { id: 'desc' };
  switch (sort) {
    case 'oldest':
      return [{ createdAt: 'asc' }, last];
    case 'price_asc':
      return [{ price: { sort: 'asc', nulls: 'last' } }, last];
    case 'price_desc':
      return [{ price: { sort: 'desc', nulls: 'last' } }, last];
    case 'area_asc':
      return [{ areaSqft: { sort: 'asc', nulls: 'last' } }, last];
    case 'area_desc':
      return [{ areaSqft: { sort: 'desc', nulls: 'last' } }, last];
    case 'popular':
      return [{ views: { _count: 'desc' } }, last];
    default:
      return [{ createdAt: 'desc' }, last];
  }
}

async function generatePropertyId(): Promise<string> {
  const count = await prisma.property.count();
  let n = count + 1;
  for (let i = 0; i < 100; i++) {
    const candidate = `RE-${String(n).padStart(6, '0')}`;
    const exists = await prisma.property.findUnique({ where: { propertyId: candidate } });
    if (!exists) return candidate;
    n += 1;
  }
  return `RE-${Date.now()}`;
}

/** Throws unless the listing exists and visitors may see it. */
export async function assertPublicProperty(id: string) {
  const property = await prisma.property.findFirst({ where: { id, status: PUBLIC }, select: { id: true } });
  if (!property) throw AppError.badRequest('This property is no longer available');
}

/** Checks every referenced row in one round trip. */
async function assertReferences(input: Partial<CreatePropertyInput>) {
  const amenityIds = [...new Set(input.amenityIds ?? [])];
  const [category, type, area, amenityCount] = await Promise.all([
    input.categoryId ? prisma.category.count({ where: { id: input.categoryId } }) : 1,
    input.propertyTypeId ? prisma.propertyType.count({ where: { id: input.propertyTypeId } }) : 1,
    input.areaId ? prisma.area.count({ where: { id: input.areaId } }) : 1,
    amenityIds.length ? prisma.amenity.count({ where: { id: { in: amenityIds } } }) : 0,
  ]);
  if (!category) throw AppError.badRequest('Invalid categoryId');
  if (!type) throw AppError.badRequest('Invalid propertyTypeId');
  if (!area) throw AppError.badRequest('Invalid areaId');
  if (amenityCount !== amenityIds.length) throw AppError.badRequest('One or more amenityIds are invalid');
  return amenityIds;
}

function buildPublicWhere(q: PublicPropertyQuery): Prisma.PropertyWhereInput {
  const where: Prisma.PropertyWhereInput = { status: q.status ?? PUBLIC };
  if (q.purpose) where.purpose = q.purpose;
  if (q.category) where.category = { slug: q.category };
  if (q.propertyType) where.propertyType = { slug: q.propertyType };
  if (q.featured === 'true') where.isFeatured = true;
  if (q.bedrooms !== undefined) where.bedrooms = { gte: q.bedrooms };
  if (q.bathrooms !== undefined) where.bathrooms = { gte: q.bathrooms };
  if (q.minPrice !== undefined || q.maxPrice !== undefined) where.price = { gte: q.minPrice, lte: q.maxPrice };
  if (q.minArea !== undefined || q.maxArea !== undefined) where.areaSqft = { gte: q.minArea, lte: q.maxArea };

  // District, upazila and area slugs repeat across the country, so every level given must match.
  if (q.area || q.upazila || q.district || q.division) {
    where.area = {
      slug: q.area,
      upazila: {
        slug: q.upazila,
        district: { slug: q.district, division: { slug: q.division } },
      },
    };
  }
  if (q.search) {
    const contains = { contains: q.search, mode: 'insensitive' } as const;
    where.OR = [
      { title: contains },
      { propertyId: contains },
      { description: contains },
      { address: contains },
      { area: { name: contains } },
      { area: { upazila: { name: contains } } },
      { area: { upazila: { district: { name: contains } } } },
    ];
  }
  return where;
}

async function paginate(
  query: { page: number; limit: number },
  where: Prisma.PropertyWhereInput,
  orderBy: Prisma.PropertyOrderByWithRelationInput[],
  include: typeof publicListInclude | typeof adminListInclude
) {
  const { page, limit, skip } = getPagination(query);
  const [total, rows] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({ where, skip, take: limit, orderBy, include }),
  ]);
  return { rows, page, limit, total };
}

export const propertyService = {
  listPublic: (query: PublicPropertyQuery) =>
    paginate(query, buildPublicWhere(query), buildSort(query.sort), publicListInclude),

  async getPublicBySlug(slug: string) {
    const property = await prisma.property.findFirst({ where: { slug, status: PUBLIC }, include: detailInclude });
    if (!property) throw AppError.notFound('Property not found');
    return property;
  },

  featured: (limit: number) =>
    prisma.property.findMany({
      where: { status: 'PUBLISHED', isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: publicListInclude,
    }),

  latest: (limit: number) =>
    prisma.property.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: publicListInclude,
    }),

  async similar(slug: string, limit = 6) {
    const base = await prisma.property.findFirst({ where: { slug, status: PUBLIC } });
    if (!base) throw AppError.notFound('Property not found');
    const alike: Prisma.PropertyWhereInput[] = [
      { categoryId: base.categoryId },
      { propertyTypeId: base.propertyTypeId },
    ];
    if (base.areaId) alike.push({ areaId: base.areaId });
    return prisma.property.findMany({
      where: { NOT: { id: base.id }, status: 'PUBLISHED', OR: alike },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: publicListInclude,
    });
  },

  async recordView(propertyId: string, meta: { ip?: string; userAgent?: string; referrer?: string }) {
    const property = await prisma.property.findFirst({ where: { id: propertyId, status: PUBLIC }, select: { id: true } });
    if (!property) throw AppError.notFound('Property not found');
    const ipHash = meta.ip ? crypto.createHash('sha256').update(meta.ip).digest('hex') : undefined;
    // One view per visitor per listing per hour.
    if (ipHash) {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recent = await prisma.propertyView.findFirst({
        where: { propertyId, ipHash, createdAt: { gte: oneHourAgo } },
      });
      if (recent) return { counted: false };
    }
    await prisma.propertyView.create({
      data: { propertyId, ipHash, userAgent: meta.userAgent?.slice(0, 500), referrer: meta.referrer?.slice(0, 1000) },
    });
    return { counted: true };
  },

  // ---------- admin ----------
  listAdmin(query: AdminPropertyQuery) {
    const where: Prisma.PropertyWhereInput = {
      status: query.status,
      purpose: query.purpose,
      categoryId: query.categoryId,
    };
    if (query.isFeatured) where.isFeatured = query.isFeatured === 'true';
    if (query.search) {
      const contains = { contains: query.search, mode: 'insensitive' } as const;
      where.OR = [{ title: contains }, { propertyId: contains }, { address: contains }];
    }
    return paginate(query, where, buildSort(query.sort), adminListInclude);
  },

  async getAdminById(id: string) {
    const property = await prisma.property.findUnique({ where: { id }, include: detailInclude });
    if (!property) throw AppError.notFound('Property not found');
    return property;
  },

  async create({ amenityIds: _ids, ...input }: CreatePropertyInput, adminId?: string) {
    const [amenityIds, slug, propertyId] = await Promise.all([
      assertReferences({ ...input, amenityIds: _ids }),
      uniqueSlug(input.title, async (s) => !!(await prisma.property.findUnique({ where: { slug: s } }))),
      generatePropertyId(),
    ]);
    const created = await prisma.property.create({
      data: {
        ...input,
        slug,
        propertyId,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : undefined,
        amenities: { create: amenityIds.map((amenityId) => ({ amenityId })) },
      },
      include: detailInclude,
    });
    await logActivity({ adminId, action: 'CREATE', entity: 'Property', entityId: created.id, description: `Property created: ${created.title}` });
    return created;
  },

  async update(id: string, { amenityIds: _ids, ...input }: UpdatePropertyInput, adminId?: string) {
    const [existing, amenityIds] = await Promise.all([
      prisma.property.findUnique({ where: { id } }),
      // Awaited together, but a missing listing is reported before a bad reference.
      assertReferences({ ...input, amenityIds: _ids }).catch((e: Error) => e),
    ]);
    if (!existing) throw AppError.notFound('Property not found');
    if (amenityIds instanceof Error) throw amenityIds;

    const floor = input.floorNumber === undefined ? existing.floorNumber : input.floorNumber;
    const floors = input.totalFloors === undefined ? existing.totalFloors : input.totalFloors;
    if (floor != null && floors != null && floor > floors) {
      throw AppError.unprocessable('Validation failed', [
        { field: 'floorNumber', message: 'Floor cannot be above the total number of floors' },
      ]);
    }

    let slug: string | undefined;
    if (input.title && input.title !== existing.title) {
      slug = await uniqueSlug(input.title, async (s) => !!(await prisma.property.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    const updated = await prisma.property.update({
      where: { id },
      data: {
        ...input,
        slug,
        publishedAt: input.status === 'PUBLISHED' && !existing.publishedAt ? new Date() : undefined,
        // A nested write runs in one transaction: amenities are never left half replaced.
        amenities: _ids && { deleteMany: {}, create: amenityIds.map((amenityId) => ({ amenityId })) },
      },
      include: detailInclude,
    });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Property', entityId: id, description: `Property updated: ${updated.title}` });
    return updated;
  },

  async remove(id: string, adminId?: string) {
    const existing = await prisma.property.findUnique({ where: { id }, include: { images: true } });
    if (!existing) throw AppError.notFound('Property not found');
    await prisma.property.delete({ where: { id } });
    await Promise.all(existing.images.map((img) => deleteImageFile(img.publicId)));
    await logActivity({ adminId, action: 'DELETE', entity: 'Property', entityId: id, description: `Property deleted: ${existing.title}` });
  },

  async setStatus(id: string, status: PropertyStatus, adminId?: string, meta?: { ip?: string; ua?: string }) {
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Property not found');
    const updated = await prisma.property.update({
      where: { id },
      data: { status, publishedAt: status === 'PUBLISHED' && !existing.publishedAt ? new Date() : undefined },
    });
    const action = status === 'PUBLISHED' ? 'PUBLISH' : status === 'ARCHIVED' ? 'ARCHIVE' : 'STATUS_CHANGE';
    await logActivity({ adminId, action, entity: 'Property', entityId: id, description: `Property ${status.toLowerCase()}: ${updated.title}`, ipAddress: meta?.ip, userAgent: meta?.ua });
    return updated;
  },

  // ---------- images ----------
  async assertExists(id: string) {
    if (!(await prisma.property.count({ where: { id } }))) throw AppError.notFound('Property not found');
  },

  async addImages(propertyId: string, files: Array<{ url: string; publicId?: string; altText?: string }>, adminId?: string) {
    const existing = await prisma.property.findUnique({ where: { id: propertyId }, include: { images: true } });
    if (!existing) throw AppError.notFound('Property not found');
    const nextOrder = Math.max(-1, ...existing.images.map((i) => i.sortOrder)) + 1;
    const hasPrimary = existing.images.some((i) => i.isPrimary);
    await prisma.propertyImage.createMany({
      data: files.map((f, idx) => ({
        ...f,
        propertyId,
        sortOrder: nextOrder + idx,
        isPrimary: !hasPrimary && idx === 0,
      })),
    });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Property', entityId: propertyId, description: `Images added to property: ${existing.title}` });
    return prisma.propertyImage.findMany({ where: { propertyId }, orderBy: imageOrder });
  },

  async updateImage(propertyId: string, imageId: string, input: { altText?: string | null; isPrimary?: true; sortOrder?: number }) {
    const img = await prisma.propertyImage.findFirst({ where: { id: imageId, propertyId } });
    if (!img) throw AppError.notFound('Image not found');
    const update = prisma.propertyImage.update({ where: { id: imageId }, data: input });
    if (!input.isPrimary) return update;
    const [, updated] = await prisma.$transaction([
      prisma.propertyImage.updateMany({ where: { propertyId, NOT: { id: imageId } }, data: { isPrimary: false } }),
      update,
    ]);
    return updated;
  },

  async deleteImage(propertyId: string, imageId: string) {
    const img = await prisma.propertyImage.findFirst({ where: { id: imageId, propertyId } });
    if (!img) throw AppError.notFound('Image not found');
    await prisma.propertyImage.delete({ where: { id: imageId } });
    if (img.isPrimary) {
      // Promote the next image so the listing keeps a cover.
      const next = await prisma.propertyImage.findFirst({ where: { propertyId }, orderBy: imageOrder });
      if (next) await prisma.propertyImage.update({ where: { id: next.id }, data: { isPrimary: true } });
    }
    await deleteImageFile(img.publicId);
  },

  async reorderImages(propertyId: string, orders: Array<{ id: string; sortOrder: number }>) {
    await prisma.$transaction(
      orders.map((o) => prisma.propertyImage.updateMany({ where: { id: o.id, propertyId }, data: { sortOrder: o.sortOrder } }))
    );
    return prisma.propertyImage.findMany({ where: { propertyId }, orderBy: imageOrder });
  },
};
