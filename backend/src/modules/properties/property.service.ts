import crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';
import { uniqueSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';

const detailInclude = {
  category: true,
  propertyType: true,
  area: { include: { upazila: { include: { district: { include: { division: true } } } } } },
  images: { orderBy: { sortOrder: 'asc' as const } },
  amenities: { include: { amenity: true } },
} as const;

const listInclude = {
  category: true,
  propertyType: true,
  images: { orderBy: { sortOrder: 'asc' as const }, take: 1 },
  _count: { select: { views: true, leads: true } },
} as const;

function buildSort(sort?: string): Prisma.PropertyOrderByWithRelationInput | Prisma.PropertyOrderByWithRelationInput[] {
  switch (sort) {
    case 'oldest':
      return { createdAt: 'asc' };
    case 'price_asc':
      return { price: 'asc' };
    case 'price_desc':
      return { price: 'desc' };
    case 'area_asc':
      return { areaSqft: 'asc' };
    case 'area_desc':
      return { areaSqft: 'desc' };
    case 'popular':
      return { views: { _count: 'desc' } };
    case 'newest':
    default:
      return { createdAt: 'desc' };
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

function buildPublicWhere(q: Record<string, any>): Prisma.PropertyWhereInput {
  const where: Prisma.PropertyWhereInput = {};
  // Only expose published-ish statuses publicly
  if (q.status) {
    where.status = q.status;
  } else {
    where.status = { in: ['PUBLISHED', 'SOLD', 'RENTED'] };
  }
  if (q.purpose) where.purpose = q.purpose;
  if (q.category) where.category = { slug: q.category };
  if (q.propertyType) where.propertyType = { slug: q.propertyType };
  if (q.featured === 'true') where.isFeatured = true;
  if (q.bedrooms !== undefined) where.bedrooms = { gte: Number(q.bedrooms) };
  if (q.bathrooms !== undefined) where.bathrooms = { gte: Number(q.bathrooms) };
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    where.price = {};
    if (q.minPrice !== undefined) where.price.gte = q.minPrice;
    if (q.maxPrice !== undefined) where.price.lte = q.maxPrice;
  }
  if (q.minArea !== undefined || q.maxArea !== undefined) {
    where.areaSqft = {};
    if (q.minArea !== undefined) where.areaSqft.gte = q.minArea;
    if (q.maxArea !== undefined) where.areaSqft.lte = q.maxArea;
  }
  // location hierarchy
  if (q.area) {
    where.area = { slug: q.area };
  } else if (q.upazila) {
    where.area = { upazila: { slug: q.upazila } };
  } else if (q.district) {
    where.area = { upazila: { district: { slug: q.district } } };
  } else if (q.division) {
    where.area = { upazila: { district: { division: { slug: q.division } } } };
  }
  if (q.search) {
    const s = String(q.search);
    where.OR = [
      { title: { contains: s, mode: 'insensitive' } },
      { propertyId: { contains: s, mode: 'insensitive' } },
      { description: { contains: s, mode: 'insensitive' } },
      { address: { contains: s, mode: 'insensitive' } },
    ];
  }
  return where;
}

export const propertyService = {
  async listPublic(query: Record<string, any>) {
    const { page, limit, skip } = getPagination(query);
    const where = buildPublicWhere(query);
    const orderBy = buildSort(query.sort);
    const [total, rows] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({ where, skip, take: limit, orderBy, include: listInclude }),
    ]);
    return { rows, page, limit, total };
  },

  async getPublicBySlug(slug: string) {
    const property = await prisma.property.findUnique({ where: { slug }, include: detailInclude });
    if (!property || !['PUBLISHED', 'SOLD', 'RENTED'].includes(property.status)) {
      throw AppError.notFound('Property not found');
    }
    return property;
  },

  async featured(limit = 8) {
    return prisma.property.findMany({
      where: { status: 'PUBLISHED', isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 24),
      include: listInclude,
    });
  },

  async latest(limit = 8) {
    return prisma.property.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 24),
      include: listInclude,
    });
  },

  async similar(slug: string, limit = 6) {
    const base = await prisma.property.findUnique({ where: { slug } });
    if (!base) throw AppError.notFound('Property not found');
    return prisma.property.findMany({
      where: {
        NOT: { id: base.id },
        status: 'PUBLISHED',
        OR: [{ categoryId: base.categoryId }, { propertyTypeId: base.propertyTypeId }, { areaId: base.areaId ?? undefined }],
      },
      take: Math.min(limit, 12),
      orderBy: { createdAt: 'desc' },
      include: listInclude,
    });
  },

  async recordView(propertyId: string, meta: { ip?: string; userAgent?: string; referrer?: string }) {
    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) throw AppError.notFound('Property not found');
    const ipHash = meta.ip ? crypto.createHash('sha256').update(meta.ip).digest('hex') : undefined;
    // basic anti-abuse: skip if same ipHash viewed same property within last hour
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
  async listAdmin(query: Record<string, any>) {
    const { page, limit, skip } = getPagination(query);
    const where: Prisma.PropertyWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.purpose) where.purpose = query.purpose;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.isFeatured === 'true') where.isFeatured = true;
    if (query.search) {
      const s = String(query.search);
      where.OR = [
        { title: { contains: s, mode: 'insensitive' } },
        { propertyId: { contains: s, mode: 'insensitive' } },
        { slug: { contains: s, mode: 'insensitive' } },
      ];
    }
    const orderBy = buildSort(query.sort);
    const [total, rows] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({ where, skip, take: limit, orderBy, include: listInclude }),
    ]);
    return { rows, page, limit, total };
  },

  async getAdminById(id: string) {
    const property = await prisma.property.findUnique({ where: { id }, include: detailInclude });
    if (!property) throw AppError.notFound('Property not found');
    return property;
  },

  async create(input: Record<string, any>, adminId?: string) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw AppError.badRequest('Invalid categoryId');
    const ptype = await prisma.propertyType.findUnique({ where: { id: input.propertyTypeId } });
    if (!ptype) throw AppError.badRequest('Invalid propertyTypeId');
    if (input.areaId) {
      const area = await prisma.area.findUnique({ where: { id: input.areaId } });
      if (!area) throw AppError.badRequest('Invalid areaId');
    }
    if (input.amenityIds?.length) {
      const count = await prisma.amenity.count({ where: { id: { in: input.amenityIds } } });
      if (count !== input.amenityIds.length) throw AppError.badRequest('One or more amenityIds are invalid');
    }
    const slug = await uniqueSlug(input.title, async (s) => !!(await prisma.property.findUnique({ where: { slug: s } })));
    const propertyId = await generatePropertyId();
    const { amenityIds, videoUrl, seoImage, ...rest } = input;

    const created = await prisma.$transaction(async (tx: any) => {
      const prop = await tx.property.create({
        data: {
          ...rest,
          propertyId,
          slug,
          videoUrl: videoUrl || undefined,
          seoImage: seoImage || undefined,
          price: rest.price ?? undefined,
          areaSqft: rest.areaSqft ?? undefined,
          publishedAt: rest.status === 'PUBLISHED' ? new Date() : undefined,
        } as any,
      });
      if (amenityIds?.length) {
        await tx.propertyAmenity.createMany({
          data: amenityIds.map((amenityId: string) => ({ propertyId: prop.id, amenityId })),
        });
      }
      return prop;
    });
    await logActivity({ adminId, action: 'CREATE', entity: 'Property', entityId: created.id, description: `Property created: ${created.title}` });
    return this.getAdminById(created.id);
  },

  async update(id: string, input: Record<string, any>, adminId?: string) {
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Property not found');
    if (input.categoryId) {
      const c = await prisma.category.findUnique({ where: { id: input.categoryId } });
      if (!c) throw AppError.badRequest('Invalid categoryId');
    }
    if (input.propertyTypeId) {
      const t = await prisma.propertyType.findUnique({ where: { id: input.propertyTypeId } });
      if (!t) throw AppError.badRequest('Invalid propertyTypeId');
    }
    if (input.areaId) {
      const a = await prisma.area.findUnique({ where: { id: input.areaId } });
      if (!a) throw AppError.badRequest('Invalid areaId');
    }
    let slug: string | undefined;
    if (input.title && input.title !== existing.title) {
      slug = await uniqueSlug(input.title, async (s) => !!(await prisma.property.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    const { amenityIds, ...rest } = input;
    if (amenityIds) {
      const count = await prisma.amenity.count({ where: { id: { in: amenityIds } } });
      if (count !== amenityIds.length) throw AppError.badRequest('One or more amenityIds are invalid');
    }
    const data: Record<string, any> = { ...rest };
    if (slug) data.slug = slug;
    if (rest.videoUrl === '') data.videoUrl = null;
    if (rest.seoImage === '') data.seoImage = null;
    if (rest.status === 'PUBLISHED' && existing.status !== 'PUBLISHED' && !existing.publishedAt) {
      data.publishedAt = new Date();
    }

    const updated = await prisma.$transaction(async (tx: any) => {
      const prop = await tx.property.update({ where: { id }, data: data as any });
      if (amenityIds !== undefined) {
        await tx.propertyAmenity.deleteMany({ where: { propertyId: id } });
        if (amenityIds.length) {
          await tx.propertyAmenity.createMany({ data: amenityIds.map((amenityId: string) => ({ propertyId: id, amenityId })) });
        }
      }
      return prop;
    });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Property', entityId: id, description: `Property updated: ${updated.title}` });
    return this.getAdminById(id);
  },

  async remove(id: string, adminId?: string) {
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Property not found');
    await prisma.property.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'Property', entityId: id, description: `Property deleted: ${existing.title}` });
  },

  async setStatus(id: string, status: 'DRAFT' | 'PUBLISHED' | 'SOLD' | 'RENTED' | 'ARCHIVED', adminId?: string, meta?: { ip?: string; ua?: string }) {
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Property not found');
    const data: Record<string, any> = { status };
    if (status === 'PUBLISHED' && !existing.publishedAt) data.publishedAt = new Date();
    const updated = await prisma.property.update({ where: { id }, data });
    const action = status === 'PUBLISHED' ? 'PUBLISH' : status === 'ARCHIVED' ? 'ARCHIVE' : 'STATUS_CHANGE';
    await logActivity({ adminId, action: action as any, entity: 'Property', entityId: id, description: `Property ${status}: ${updated.title}`, ipAddress: meta?.ip, userAgent: meta?.ua });
    return updated;
  },

  // ---------- images ----------
  async addImages(propertyId: string, files: Array<{ url: string; publicId?: string; altText?: string }>, adminId?: string) {
    const existing = await prisma.property.findUnique({ where: { id: propertyId }, include: { images: true } });
    if (!existing) throw AppError.notFound('Property not found');
    const startOrder = existing.images.length;
    const hasPrimary = existing.images.some((i) => i.isPrimary);
    const data = files.map((f, idx) => ({
      propertyId,
      url: f.url,
      publicId: f.publicId,
      altText: f.altText,
      sortOrder: startOrder + idx,
      isPrimary: !hasPrimary && idx === 0,
    }));
    await prisma.propertyImage.createMany({ data });
    await logActivity({ adminId, action: 'UPDATE', entity: 'Property', entityId: propertyId, description: `Images added to property: ${existing.title}` });
    return prisma.propertyImage.findMany({ where: { propertyId }, orderBy: { sortOrder: 'asc' } });
  },

  async updateImage(propertyId: string, imageId: string, input: { altText?: string; isPrimary?: boolean; sortOrder?: number }) {
    const img = await prisma.propertyImage.findFirst({ where: { id: imageId, propertyId } });
    if (!img) throw AppError.notFound('Image not found');
    if (input.isPrimary) {
      await prisma.propertyImage.updateMany({ where: { propertyId }, data: { isPrimary: false } });
    }
    return prisma.propertyImage.update({ where: { id: imageId }, data: input });
  },

  async deleteImage(propertyId: string, imageId: string) {
    const img = await prisma.propertyImage.findFirst({ where: { id: imageId, propertyId } });
    if (!img) throw AppError.notFound('Image not found');
    await prisma.propertyImage.delete({ where: { id: imageId } });
    return img;
  },

  async reorderImages(propertyId: string, orders: Array<{ id: string; sortOrder: number }>) {
    await prisma.$transaction(
      orders.map((o) => prisma.propertyImage.updateMany({ where: { id: o.id, propertyId }, data: { sortOrder: o.sortOrder } }))
    );
    return prisma.propertyImage.findMany({ where: { propertyId }, orderBy: { sortOrder: 'asc' } });
  },
};
