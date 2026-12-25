import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { logActivity } from '../../utils/activity';
import { env } from '../../config/env';

export const settingsService = {
  async get() {
    const row = await prisma.websiteSetting.findFirst({ orderBy: { createdAt: 'asc' } });
    return row ?? prisma.websiteSetting.create({ data: { siteName: 'Real Estate' } });
  },
  async update(input: Prisma.WebsiteSettingUpdateInput, adminId?: string) {
    const { id } = await this.get();
    const row = await prisma.websiteSetting.update({ where: { id }, data: input });
    await logActivity({ adminId, action: 'UPDATE', entity: 'WebsiteSetting', entityId: id, description: 'Website settings updated' });
    return row;
  },
  async contact() {
    const s = await this.get();
    return {
      phone: s.phone,
      whatsappNumber: s.whatsappNumber || env.whatsappNumber || null,
      email: s.email,
      address: s.address,
      openingHours: s.openingHours,
    };
  },
  socialPublic: () => prisma.socialLink.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
  socialAdmin: () => prisma.socialLink.findMany({ orderBy: { sortOrder: 'asc' } }),
  async createSocial(input: Prisma.SocialLinkCreateInput, adminId?: string) {
    const exists = await prisma.socialLink.findUnique({ where: { platform: input.platform } });
    if (exists) throw AppError.conflict('Platform already exists');
    const row = await prisma.socialLink.create({ data: input });
    await logActivity({ adminId, action: 'CREATE', entity: 'SocialLink', entityId: row.id, description: `Social link created: ${row.platform}` });
    return row;
  },
  async updateSocial(id: string, input: Prisma.SocialLinkUpdateInput, adminId?: string) {
    const row = await prisma.socialLink.update({ where: { id }, data: input });
    await logActivity({ adminId, action: 'UPDATE', entity: 'SocialLink', entityId: id, description: `Social link updated: ${row.platform}` });
    return row;
  },
  async deleteSocial(id: string, adminId?: string) {
    const row = await prisma.socialLink.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'SocialLink', entityId: id, description: `Social link deleted: ${row.platform}` });
  },
};
