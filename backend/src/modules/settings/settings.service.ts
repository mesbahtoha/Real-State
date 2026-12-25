import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { logActivity } from '../../utils/activity';
import { env } from '../../config/env';

export const settingsService = {
  async get() {
    let row = await prisma.websiteSetting.findFirst();
    if (!row) {
      row = await prisma.websiteSetting.create({ data: { siteName: 'Real Estate' } });
    }
    return row;
  },
  async update(input: Record<string, any>, adminId?: string) {
    const existing = await prisma.websiteSetting.findFirst();
    const clean: Record<string, any> = {};
    for (const [k, v] of Object.entries(input)) {
      clean[k] = v === '' ? null : v;
    }
    let row;
    if (!existing) {
      row = await prisma.websiteSetting.create({ data: clean });
    } else {
      row = await prisma.websiteSetting.update({ where: { id: existing.id }, data: clean });
    }
    await logActivity({ adminId, action: 'UPDATE', entity: 'WebsiteSetting', entityId: row.id, description: 'Website settings updated' });
    return row;
  },
  async contact() {
    const s = await this.get();
    return {
      phone: s.phone,
      whatsappNumber: s.whatsappNumber ?? env.whatsappNumber,
      email: s.email,
      address: s.address,
      openingHours: s.openingHours,
    };
  },
  socialPublic: () => prisma.socialLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
  socialAdmin: () => prisma.socialLink.findMany({ orderBy: { sortOrder: 'asc' } }),
  async createSocial(input: { platform: string; url: string; isActive?: boolean; sortOrder?: number }) {
    const exists = await prisma.socialLink.findUnique({ where: { platform: input.platform } });
    if (exists) throw AppError.conflict('Platform already exists');
    return prisma.socialLink.create({ data: input });
  },
  async updateSocial(id: string, input: Partial<{ platform: string; url: string; isActive: boolean; sortOrder: number }>) {
    try {
      return await prisma.socialLink.update({ where: { id }, data: input });
    } catch { throw AppError.notFound('Social link not found'); }
  },
  async deleteSocial(id: string) {
    try {
      return await prisma.socialLink.delete({ where: { id } });
    } catch { throw AppError.notFound('Social link not found'); }
  },
};
