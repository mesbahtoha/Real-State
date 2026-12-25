import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { comparePassword } from '../../utils/password';
import { signAdminToken } from '../../utils/jwt';
import { logActivity } from '../../utils/activity';
import type { LoginInput } from './auth.validation';

export const authService = {
  async login(input: LoginInput, meta?: { ipAddress?: string; userAgent?: string }) {
    const admin = await prisma.admin.findUnique({ where: { email: input.email } });
    if (!admin) {
      throw AppError.unauthorized('Invalid email or password');
    }
    if (!admin.isActive) {
      throw AppError.unauthorized('Account is deactivated');
    }
    const ok = await comparePassword(input.password, admin.passwordHash);
    if (!ok) {
      throw AppError.unauthorized('Invalid email or password');
    }
    const accessToken = signAdminToken({ sub: admin.id, email: admin.email, role: admin.role });
    await logActivity({
      adminId: admin.id,
      action: 'LOGIN',
      entity: 'Admin',
      entityId: admin.id,
      description: `Admin logged in: ${admin.email}`,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
    });
    return {
      admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
      accessToken,
    };
  },

  async me(adminId: string) {
    const admin = await prisma.admin.findUnique({ where: { id: adminId } });
    if (!admin || !admin.isActive) throw AppError.unauthorized('Session invalid');
    const { passwordHash: _omit, ...safe } = admin;
    return safe;
  },
};
