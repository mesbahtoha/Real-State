import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { logActivity } from '../../utils/activity';

export const seoService = {
  async getByPage(pageKey: string) {
    const row = await prisma.seoSetting.findUnique({ where: { pageKey } });
    if (!row) throw AppError.notFound('SEO setting not found');
    return row;
  },
  listAdmin: () => prisma.seoSetting.findMany({ orderBy: { pageKey: 'asc' } }),
  async upsert(pageKey: string, input: Omit<Prisma.SeoSettingCreateInput, 'pageKey'>, adminId?: string) {
    const row = await prisma.seoSetting.upsert({ where: { pageKey }, update: input, create: { pageKey, ...input } });
    await logActivity({ adminId, action: 'UPDATE', entity: 'SeoSetting', entityId: row.id, description: `SEO updated: ${pageKey}` });
    return row;
  },
};
