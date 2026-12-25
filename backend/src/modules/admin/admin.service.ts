import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { hashPassword } from '../../utils/password';
import { getPagination } from '../../utils/pagination';
import { logActivity } from '../../utils/activity';
import { forgetAdmins } from '../../middlewares/auth.middleware';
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
    const { page, limit, skip } = getPagination(query);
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
        role: input.role,
      },
    });
    await logActivity({
      adminId: actorId, action: 'CREATE', entity: 'Admin', entityId: admin.id,
      description: `Admin created: ${admin.email}`, ipAddress: meta?.ip, userAgent: meta?.ua,
    });
    return sanitize(admin);
  },

  async update(id: string, input: UpdateInput, actorId?: string) {
    if (id === actorId && (input.isActive === false || (input.role && input.role !== 'SUPER_ADMIN'))) {
      throw AppError.badRequest('You cannot deactivate or demote your own account');
    }
    const { password, ...rest } = input;
    const admin = await prisma.admin.update({
      where: { id },
      data: { ...rest, ...(password ? { passwordHash: await hashPassword(password) } : {}) },
    });
    forgetAdmins();
    await logActivity({ adminId: actorId, action: 'UPDATE', entity: 'Admin', entityId: id, description: `Admin updated: ${admin.email}` });
    return sanitize(admin);
  },

  async remove(id: string, actorId?: string) {
    if (id === actorId) throw AppError.badRequest('You cannot delete your own account');
    const admin = await prisma.admin.delete({ where: { id } });
    forgetAdmins();
    await logActivity({ adminId: actorId, action: 'DELETE', entity: 'Admin', entityId: id, description: `Admin deleted: ${admin.email}` });
  },

  async dashboard() {
    // Grouped counts: 4 short queries instead of 14, which matters when the database is far away.
    const [properties, featured, leads, visits] = await Promise.all([
      prisma.property.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.property.count({ where: { isFeatured: true } }),
      prisma.lead.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.visitRequest.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const tally = <S extends string>(rows: Array<{ status: S; _count: { _all: number } }>) => ({
      total: rows.reduce((n, r) => n + r._count._all, 0),
      of: (status: S) => rows.find((r) => r.status === status)?._count._all ?? 0,
    });
    const [p, l, v] = [tally(properties), tally(leads), tally(visits)];
    return {
      properties: { total: p.total, published: p.of('PUBLISHED'), draft: p.of('DRAFT'), sold: p.of('SOLD'), rented: p.of('RENTED'), featured },
      leads: { total: l.total, new: l.of('NEW'), contacted: l.of('CONTACTED'), closed: l.of('CLOSED') },
      visitRequests: { total: v.total, pending: v.of('PENDING'), confirmed: v.of('CONFIRMED'), completed: v.of('COMPLETED') },
    };
  },
};
