import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { toSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';

async function uniqueChildSlug(base: string, check: (s: string) => Promise<boolean>) {
  let slug = toSlug(base) || 'item';
  let candidate = slug;
  let i = 2;
  while (await check(candidate)) {
    candidate = `${slug}-${i}`;
    i += 1;
  }
  return candidate;
}

export const locationService = {
  // ---- public ----
  divisions: () => prisma.division.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
  districtsByDivision: async (divisionId: string) => {
    const div = await prisma.division.findUnique({ where: { id: divisionId } });
    if (!div) throw AppError.notFound('Division not found');
    return prisma.district.findMany({ where: { divisionId, isActive: true }, orderBy: { name: 'asc' } });
  },
  upazilasByDistrict: async (districtId: string) => {
    const d = await prisma.district.findUnique({ where: { id: districtId } });
    if (!d) throw AppError.notFound('District not found');
    return prisma.upazila.findMany({ where: { districtId, isActive: true }, orderBy: { name: 'asc' } });
  },
  areasByUpazila: async (upazilaId: string) => {
    const u = await prisma.upazila.findUnique({ where: { id: upazilaId } });
    if (!u) throw AppError.notFound('Upazila not found');
    return prisma.area.findMany({ where: { upazilaId, isActive: true }, orderBy: { name: 'asc' } });
  },
  districtBySlug: async (slug: string) => {
    const d = await prisma.district.findFirst({ where: { slug }, include: { division: true, upazilas: { include: { areas: true } } } });
    if (!d) throw AppError.notFound('District not found');
    return d;
  },
  fullTree: () =>
    prisma.division.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: { districts: { where: { isActive: true }, orderBy: { name: 'asc' } } },
    }),

  // ---- admin divisions ----
  async createDivision(name: string, adminId?: string) {
    const slug = await uniqueChildSlug(name, async (s) => !!(await prisma.division.findUnique({ where: { slug: s } })));
    const row = await prisma.division.create({ data: { name, slug } });
    await logActivity({ adminId, action: 'CREATE', entity: 'Division', entityId: row.id, description: `Division created: ${name}` });
    return row;
  },
  async updateDivision(id: string, input: { name?: string; isActive?: boolean }, adminId?: string) {
    const existing = await prisma.division.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Division not found');
    let slug: string | undefined;
    if (input.name && input.name !== existing.name) {
      slug = await uniqueChildSlug(input.name, async (s) => !!(await prisma.division.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    return prisma.division.update({ where: { id }, data: { ...input, ...(slug ? { slug } : {}) } });
  },
  async deleteDivision(id: string) {
    const count = await prisma.district.count({ where: { divisionId: id } });
    if (count > 0) throw AppError.badRequest('Cannot delete division with districts');
    try {
      return await prisma.division.delete({ where: { id } });
    } catch { throw AppError.notFound('Division not found'); }
  },

  // ---- admin districts ----
  async createDistrict(input: { name: string; divisionId: string; isActive?: boolean }, adminId?: string) {
    const div = await prisma.division.findUnique({ where: { id: input.divisionId } });
    if (!div) throw AppError.badRequest('Invalid divisionId');
    const slug = await uniqueChildSlug(input.name, async (s) => !!(await prisma.district.findFirst({ where: { divisionId: input.divisionId, slug: s } })));
    const row = await prisma.district.create({ data: { ...input, slug } });
    await logActivity({ adminId, action: 'CREATE', entity: 'District', entityId: row.id, description: `District created: ${row.name}` });
    return row;
  },
  async updateDistrict(id: string, input: { name?: string; divisionId?: string; isActive?: boolean }) {
    const existing = await prisma.district.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('District not found');
    const divisionId = input.divisionId ?? existing.divisionId;
    let slug: string | undefined;
    if (input.name && (input.name !== existing.name || divisionId !== existing.divisionId)) {
      slug = await uniqueChildSlug(input.name, async (s) => !!(await prisma.district.findFirst({ where: { divisionId, slug: s, NOT: { id } } })));
    }
    return prisma.district.update({ where: { id }, data: { ...input, ...(slug ? { slug } : {}) } });
  },
  async deleteDistrict(id: string) {
    const count = await prisma.upazila.count({ where: { districtId: id } });
    if (count > 0) throw AppError.badRequest('Cannot delete district with upazilas');
    try {
      return await prisma.district.delete({ where: { id } });
    } catch { throw AppError.notFound('District not found'); }
  },

  // ---- admin upazilas ----
  async createUpazila(input: { name: string; districtId: string; isActive?: boolean }) {
    const d = await prisma.district.findUnique({ where: { id: input.districtId } });
    if (!d) throw AppError.badRequest('Invalid districtId');
    const slug = await uniqueChildSlug(input.name, async (s) => !!(await prisma.upazila.findFirst({ where: { districtId: input.districtId, slug: s } })));
    return prisma.upazila.create({ data: { ...input, slug } });
  },
  async updateUpazila(id: string, input: { name?: string; districtId?: string; isActive?: boolean }) {
    const existing = await prisma.upazila.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Upazila not found');
    const districtId = input.districtId ?? existing.districtId;
    let slug: string | undefined;
    if (input.name && (input.name !== existing.name || districtId !== existing.districtId)) {
      slug = await uniqueChildSlug(input.name, async (s) => !!(await prisma.upazila.findFirst({ where: { districtId, slug: s, NOT: { id } } })));
    }
    return prisma.upazila.update({ where: { id }, data: { ...input, ...(slug ? { slug } : {}) } });
  },
  async deleteUpazila(id: string) {
    const count = await prisma.area.count({ where: { upazilaId: id } });
    if (count > 0) throw AppError.badRequest('Cannot delete upazila with areas');
    try {
      return await prisma.upazila.delete({ where: { id } });
    } catch { throw AppError.notFound('Upazila not found'); }
  },

  // ---- admin areas ----
  async createArea(input: { name: string; upazilaId: string; isActive?: boolean }) {
    const u = await prisma.upazila.findUnique({ where: { id: input.upazilaId } });
    if (!u) throw AppError.badRequest('Invalid upazilaId');
    const slug = await uniqueChildSlug(input.name, async (s) => !!(await prisma.area.findFirst({ where: { upazilaId: input.upazilaId, slug: s } })));
    return prisma.area.create({ data: { ...input, slug } });
  },
  async updateArea(id: string, input: { name?: string; upazilaId?: string; isActive?: boolean }) {
    const existing = await prisma.area.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Area not found');
    const upazilaId = input.upazilaId ?? existing.upazilaId;
    let slug: string | undefined;
    if (input.name && (input.name !== existing.name || upazilaId !== existing.upazilaId)) {
      slug = await uniqueChildSlug(input.name, async (s) => !!(await prisma.area.findFirst({ where: { upazilaId, slug: s, NOT: { id } } })));
    }
    return prisma.area.update({ where: { id }, data: { ...input, ...(slug ? { slug } : {}) } });
  },
  async deleteArea(id: string) {
    const count = await prisma.property.count({ where: { areaId: id } });
    if (count > 0) throw AppError.badRequest('Cannot delete area with properties');
    try {
      return await prisma.area.delete({ where: { id } });
    } catch { throw AppError.notFound('Area not found'); }
  },
};
