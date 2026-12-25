import { prisma } from '../../config/database';
import { logActivity } from '../../utils/activity';

export const homepageService = {
  listPublic: () => prisma.homepageSection.findMany({ where: { isEnabled: true }, orderBy: { sortOrder: 'asc' } }),
  listAdmin: () => prisma.homepageSection.findMany({ orderBy: { sortOrder: 'asc' } }),
  async updateSection(sectionKey: string, input: Record<string, any>, adminId?: string) {
    const row = await prisma.homepageSection.update({ where: { sectionKey }, data: input });
    await logActivity({ adminId, action: 'UPDATE', entity: 'HomepageSection', entityId: row.id, description: `Homepage section updated: ${sectionKey}` });
    return row;
  },
};
