import { prisma } from '../../config/database';

export const analyticsService = {
  async overview() {
    const [
      totalProperties, publishedProperties, featuredProperties,
      totalLeads, newLeads, totalVisitRequests,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: 'PUBLISHED' } }),
      prisma.property.count({ where: { isFeatured: true } }),
      prisma.lead.count(),
      prisma.lead.count({ where: { status: 'NEW' } }),
      prisma.visitRequest.count(),
    ]);
    return { totalProperties, publishedProperties, featuredProperties, totalLeads, newLeads, totalVisitRequests };
  },

  async properties() {
    const [byStatus, byPurpose, topViewed] = await Promise.all([
      prisma.property.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.property.groupBy({ by: ['purpose'], _count: { _all: true } }),
      prisma.property.findMany({
        take: 10,
        orderBy: { views: { _count: 'desc' } },
        select: { id: true, propertyId: true, title: true, slug: true, status: true, _count: { select: { views: true, leads: true } } },
      }),
    ]);
    return { byStatus, byPurpose, topViewed };
  },

  async leads() {
    const byStatus = await prisma.lead.groupBy({ by: ['status'], _count: { _all: true } });
    const last30 = new Date();
    last30.setDate(last30.getDate() - 30);
    const recent = await prisma.lead.count({ where: { createdAt: { gte: last30 } } });
    return { byStatus, last30Days: recent };
  },

  async views() {
    const last30 = new Date();
    last30.setDate(last30.getDate() - 30);
    const total = await prisma.propertyView.count();
    const last30Count = await prisma.propertyView.count({ where: { createdAt: { gte: last30 } } });
    const top = await prisma.propertyView.groupBy({
      by: ['propertyId'], _count: { _all: true }, orderBy: { _count: { propertyId: 'desc' } }, take: 10,
    });
    return { total, last30Days: last30Count, topProperties: top };
  },
};
