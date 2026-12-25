import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { getPagination } from '../../utils/pagination';

export const mediaService = {
  async list(query: { page?: number; limit?: number; type?: string }) {
    const { page, limit, skip } = getPagination(query as any);
    const where: Record<string, any> = {};
    if (query.type) where.type = query.type;
    const [total, rows] = await Promise.all([
      prisma.media.count({ where }),
      prisma.media.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    ]);
    return { rows, page, limit, total };
  },
  async createMany(items: Array<{ name: string; url: string; publicId?: string; type: 'IMAGE' | 'VIDEO' | 'DOCUMENT'; size?: number; mimeType?: string }>) {
    if (!items.length) return [];
    await prisma.media.createMany({ data: items });
    return prisma.media.findMany({ where: { url: { in: items.map((i) => i.url) } }, orderBy: { createdAt: 'desc' }, take: items.length });
  },
  async remove(id: string) {
    const row = await prisma.media.findUnique({ where: { id } });
    if (!row) throw AppError.notFound('Media not found');
    await prisma.media.delete({ where: { id } });
    return row;
  },
};
