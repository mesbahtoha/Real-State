import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

export const seoService = {
  async getByPage(pageKey: string) {
    const row = await prisma.seoSetting.findUnique({ where: { pageKey } });
    if (!row) throw AppError.notFound('SEO setting not found');
    return row;
  },
  listAdmin: () => prisma.seoSetting.findMany({ orderBy: { pageKey: 'asc' } }),
  async upsert(pageKey: string, input: Record<string, any>) {
    return prisma.seoSetting.upsert({
      where: { pageKey },
      update: input,
      create: { pageKey, ...input },
    });
  },
};
