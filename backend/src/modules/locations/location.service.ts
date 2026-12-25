import { prisma } from '../../config/database';
import { PUBLIC_PROPERTY_STATUSES } from '../../config/constants';
import { AppError } from '../../utils/AppError';
import { uniqueSlug } from '../../utils/slug';
import { logActivity } from '../../utils/activity';

type Update<K extends string> = { name?: string; isActive?: boolean } & { [P in K]?: string };

function log(action: 'CREATE' | 'UPDATE' | 'DELETE', entity: string, row: { id: string; name: string }, adminId?: string) {
  const verb = { CREATE: 'created', UPDATE: 'updated', DELETE: 'deleted' }[action];
  return logActivity({ adminId, action, entity, entityId: row.id, description: `${entity} ${verb}: ${row.name}` });
}

/** Number of publicly visible listings per district id. */
async function countByDistrict(): Promise<Map<string, number>> {
  const perArea = await prisma.property.groupBy({
    by: ['areaId'],
    where: { status: { in: [...PUBLIC_PROPERTY_STATUSES] }, areaId: { not: null } },
    _count: { _all: true },
  });
  const areas = await prisma.area.findMany({
    where: { id: { in: perArea.map((p) => p.areaId as string) } },
    select: { id: true, upazila: { select: { districtId: true } } },
  });
  const districtOf = new Map(areas.map((a) => [a.id, a.upazila.districtId]));
  const counts = new Map<string, number>();
  for (const p of perArea) {
    const district = districtOf.get(p.areaId as string);
    if (district) counts.set(district, (counts.get(district) ?? 0) + p._count._all);
  }
  return counts;
}

export const locationService = {
  // ---- public ----
  divisions: () => prisma.division.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
  async districtsByDivision(divisionId: string) {
    if (!(await prisma.division.count({ where: { id: divisionId } }))) throw AppError.notFound('Division not found');
    return prisma.district.findMany({ where: { divisionId, isActive: true }, orderBy: { name: 'asc' } });
  },
  async upazilasByDistrict(districtId: string) {
    if (!(await prisma.district.count({ where: { id: districtId } }))) throw AppError.notFound('District not found');
    return prisma.upazila.findMany({ where: { districtId, isActive: true }, orderBy: { name: 'asc' } });
  },
  async areasByUpazila(upazilaId: string) {
    if (!(await prisma.upazila.count({ where: { id: upazilaId } }))) throw AppError.notFound('Upazila not found');
    return prisma.area.findMany({ where: { upazilaId, isActive: true }, orderBy: { name: 'asc' } });
  },
  async districtBySlug(slug: string) {
    const visible = { where: { isActive: true }, orderBy: { name: 'asc' } } as const;
    const d = await prisma.district.findFirst({
      where: { slug, isActive: true },
      include: { division: true, upazilas: { ...visible, include: { areas: visible } } },
    });
    if (!d) throw AppError.notFound('District not found');
    return d;
  },
  async fullTree() {
    const [divisions, counts] = await Promise.all([
      prisma.division.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        include: { districts: { where: { isActive: true }, orderBy: { name: 'asc' } } },
      }),
      countByDistrict(),
    ]);
    return divisions.map((d) => ({
      ...d,
      districts: d.districts.map((x) => ({ ...x, propertyCount: counts.get(x.id) ?? 0 })),
    }));
  },

  // ---- admin divisions ----
  async createDivision(name: string, adminId?: string) {
    const slug = await uniqueSlug(name, async (s) => !!(await prisma.division.findUnique({ where: { slug: s } })));
    const row = await prisma.division.create({ data: { name, slug } });
    await log('CREATE', 'Division', row, adminId);
    return row;
  },
  async updateDivision(id: string, input: Update<never>, adminId?: string) {
    const existing = await prisma.division.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Division not found');
    let slug: string | undefined;
    if (input.name && input.name !== existing.name) {
      slug = await uniqueSlug(input.name, async (s) => !!(await prisma.division.findFirst({ where: { slug: s, NOT: { id } } })));
    }
    const row = await prisma.division.update({ where: { id }, data: { ...input, slug } });
    await log('UPDATE', 'Division', row, adminId);
    return row;
  },
  async deleteDivision(id: string, adminId?: string) {
    if (await prisma.district.count({ where: { divisionId: id } })) {
      throw AppError.badRequest('This division still has districts. Delete or move them first.');
    }
    await log('DELETE', 'Division', await prisma.division.delete({ where: { id } }), adminId);
  },

  // ---- admin districts ----
  async createDistrict(input: { name: string; divisionId: string; isActive?: boolean }, adminId?: string) {
    const divisionId = input.divisionId;
    if (!(await prisma.division.count({ where: { id: divisionId } }))) throw AppError.badRequest('Invalid divisionId');
    const slug = await uniqueSlug(input.name, async (s) => !!(await prisma.district.findFirst({ where: { divisionId, slug: s } })));
    const row = await prisma.district.create({ data: { ...input, slug } });
    await log('CREATE', 'District', row, adminId);
    return row;
  },
  async updateDistrict(id: string, input: Update<'divisionId'>, adminId?: string) {
    const existing = await prisma.district.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('District not found');
    const name = input.name ?? existing.name;
    const divisionId = input.divisionId ?? existing.divisionId;
    if (divisionId !== existing.divisionId && !(await prisma.division.count({ where: { id: divisionId } }))) {
      throw AppError.badRequest('Invalid divisionId');
    }
    let slug: string | undefined;
    if (name !== existing.name || divisionId !== existing.divisionId) {
      slug = await uniqueSlug(name, async (s) => !!(await prisma.district.findFirst({ where: { divisionId, slug: s, NOT: { id } } })));
    }
    const row = await prisma.district.update({ where: { id }, data: { ...input, slug } });
    await log('UPDATE', 'District', row, adminId);
    return row;
  },
  async deleteDistrict(id: string, adminId?: string) {
    if (await prisma.upazila.count({ where: { districtId: id } })) {
      throw AppError.badRequest('This district still has upazilas. Delete or move them first.');
    }
    await log('DELETE', 'District', await prisma.district.delete({ where: { id } }), adminId);
  },

  // ---- admin upazilas ----
  async createUpazila(input: { name: string; districtId: string; isActive?: boolean }, adminId?: string) {
    const districtId = input.districtId;
    if (!(await prisma.district.count({ where: { id: districtId } }))) throw AppError.badRequest('Invalid districtId');
    const slug = await uniqueSlug(input.name, async (s) => !!(await prisma.upazila.findFirst({ where: { districtId, slug: s } })));
    const row = await prisma.upazila.create({ data: { ...input, slug } });
    await log('CREATE', 'Upazila', row, adminId);
    return row;
  },
  async updateUpazila(id: string, input: Update<'districtId'>, adminId?: string) {
    const existing = await prisma.upazila.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Upazila not found');
    const name = input.name ?? existing.name;
    const districtId = input.districtId ?? existing.districtId;
    if (districtId !== existing.districtId && !(await prisma.district.count({ where: { id: districtId } }))) {
      throw AppError.badRequest('Invalid districtId');
    }
    let slug: string | undefined;
    if (name !== existing.name || districtId !== existing.districtId) {
      slug = await uniqueSlug(name, async (s) => !!(await prisma.upazila.findFirst({ where: { districtId, slug: s, NOT: { id } } })));
    }
    const row = await prisma.upazila.update({ where: { id }, data: { ...input, slug } });
    await log('UPDATE', 'Upazila', row, adminId);
    return row;
  },
  async deleteUpazila(id: string, adminId?: string) {
    if (await prisma.area.count({ where: { upazilaId: id } })) {
      throw AppError.badRequest('This upazila still has areas. Delete or move them first.');
    }
    await log('DELETE', 'Upazila', await prisma.upazila.delete({ where: { id } }), adminId);
  },

  // ---- admin areas ----
  async createArea(input: { name: string; upazilaId: string; isActive?: boolean }, adminId?: string) {
    const upazilaId = input.upazilaId;
    if (!(await prisma.upazila.count({ where: { id: upazilaId } }))) throw AppError.badRequest('Invalid upazilaId');
    const slug = await uniqueSlug(input.name, async (s) => !!(await prisma.area.findFirst({ where: { upazilaId, slug: s } })));
    const row = await prisma.area.create({ data: { ...input, slug } });
    await log('CREATE', 'Area', row, adminId);
    return row;
  },
  async updateArea(id: string, input: Update<'upazilaId'>, adminId?: string) {
    const existing = await prisma.area.findUnique({ where: { id } });
    if (!existing) throw AppError.notFound('Area not found');
    const name = input.name ?? existing.name;
    const upazilaId = input.upazilaId ?? existing.upazilaId;
    if (upazilaId !== existing.upazilaId && !(await prisma.upazila.count({ where: { id: upazilaId } }))) {
      throw AppError.badRequest('Invalid upazilaId');
    }
    let slug: string | undefined;
    if (name !== existing.name || upazilaId !== existing.upazilaId) {
      slug = await uniqueSlug(name, async (s) => !!(await prisma.area.findFirst({ where: { upazilaId, slug: s, NOT: { id } } })));
    }
    const row = await prisma.area.update({ where: { id }, data: { ...input, slug } });
    await log('UPDATE', 'Area', row, adminId);
    return row;
  },
  async deleteArea(id: string, adminId?: string) {
    if (await prisma.property.count({ where: { areaId: id } })) {
      throw AppError.badRequest('This area still has listings. Delete or move them first.');
    }
    await log('DELETE', 'Area', await prisma.area.delete({ where: { id } }), adminId);
  },
};
