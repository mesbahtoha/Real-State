import { MediaType, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { getPagination } from '../../utils/pagination';
import { logActivity } from '../../utils/activity';

export const mediaService = {
  async list(query: { page?: number; limit?: number; type?: MediaType }) {
    const { page, limit, skip } = getPagination(query);
    const where: Prisma.MediaWhereInput = query.type ? { type: query.type } : {};
    const [total, rows] = await Promise.all([
      prisma.media.count({ where }),
      prisma.media.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    ]);
    return { rows, page, limit, total };
  },
  async createMany(items: Prisma.MediaCreateManyInput[], adminId?: string) {
    const rows = await prisma.media.createManyAndReturn({ data: items });
    await logActivity({ adminId, action: 'CREATE', entity: 'Media', description: `${rows.length} image(s) uploaded` });
    return rows;
  },
  async remove(id: string, adminId?: string) {
    const row = await prisma.media.delete({ where: { id } });
    await logActivity({ adminId, action: 'DELETE', entity: 'Media', entityId: id, description: `Media deleted: ${row.name}` });
    return row;
  },
};
