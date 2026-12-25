import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { hashPassword } from '../../utils/password';
import { getPagination } from '../../utils/pagination';
import { logActivity } from '../../utils/activity';
import type { z } from 'zod';
import type { createAdminSchema, updateAdminSchema } from './admin.validation';

type CreateInput = z.infer<typeof createAdminSchema>;
type UpdateInput = z.infer<typeof updateAdminSchema>;

function sanitize(admin: Record<string, any>) {
  const { passwordHash: _o, ...rest } = admin;
  return rest;
}

export const adminService = {
  async list(query: { page?: number; limit?: number }) {
    const { page, limit, skip } = getPagination(query as any);
    const [total, rows] = await Promise.all([
      prisma.admin.count(),
      prisma.admin.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    ]);
    return { rows: rows.map(sanitize), page, limit, total };
  },

  async create(input: CreateInput, actorId?: string, meta?: { ip?: string; ua?: string }) {
    const exists = await prisma.admin.findUnique({ where: { email: input.email } });
    if (exists) throw AppError.conflict('Admin with this email already exists');
    const admin = await prisma.admin.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await hashPassword(input.password),
        role: input.role as any,
      },
    });
    await logActivity({
      adminId: actorId, action: 'CREATE', entity: 'Admin', entityId: admin.id,
      description: `Admin created: ${admin.email}`, ipAddress: meta?.ip, userAgent: meta?.ua,
    });
    return sanitize(admin);
  },

  async update(id: string, input: UpdateInput, actorId?: string) {
    const data: Record<string, any> = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.role !== undefined) data.role = input.role;
    if (input.isActive !== undefined) data.isActive = input.isActive;
    if (input.password) data.passwordHash = await hashPassword(input.password);
    try {
      const admin = await prisma.admin.update({ where: { id }, data });
      await logActivity({ adminId: actorId, action: 'UPDATE', entity: 'Admin', entityId: id, description: `Admin updated: ${admin.email}` });
      return sanitize(admin);
    } catch {
      throw AppError.notFound('Admin not found');
    }
  },

  async remove(id: string, actorId?: string) {
    if (id === actorId) throw AppError.badRequest('You cannot delete your own account');
    try {
      const admin = await prisma.admin.delete({ where: { id } });
      await logActivity({ adminId: actorId, action: 'DELETE', entity: 'Admin', entityId: id, description: `Admin deleted: ${admin.email}` });
      return sanitize(admin);
    } catch {
      throw AppError.notFound('Admin not found');
    }
  },

  async dashboard() {
    const [
      total, published, draft, sold, rented, featured,
      totalLeads, newLeads, contactedLeads, closedLeads,
      totalVisits, pendingVisits, confirmedVisits, completedVisits,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: 'PUBLISHED' } }),
      prisma.property.count({ where: { status: 'DRAFT' } }),
      prisma.property.count({ where: { status: 'SOLD' } }),
      prisma.property.count({ where: { status: 'RENTED' } }),
      prisma.property.count({ where: { isFeatured: true } }),
      prisma.lead.count(),
      prisma.lead.count({ where: { status: 'NEW' } }),
      prisma.lead.count({ where: { status: 'CONTACTED' } }),
      prisma.lead.count({ where: { status: 'CLOSED' } }),
      prisma.visitRequest.count(),
      prisma.visitRequest.count({ where: { status: 'PENDING' } }),
      prisma.visitRequest.count({ where: { status: 'CONFIRMED' } }),
      prisma.visitRequest.count({ where: { status: 'COMPLETED' } }),
    ]);
    return {
      properties: { total, published, draft, sold, rented, featured },
      leads: { total: totalLeads, new: newLeads, contacted: contactedLeads, closed: closedLeads },
      visitRequests: { total: totalVisits, pending: pendingVisits, confirmed: confirmedVisits, completed: completedVisits },
    };
  },
};
