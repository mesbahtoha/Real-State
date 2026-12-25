import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { comparePassword } from '../../utils/password';
import { signAdminToken } from '../../utils/jwt';
import { logActivity } from '../../utils/activity';
import type { LoginInput } from './auth.validation';

// Compared against when the email is unknown, so both failures take the same time.
const DUMMY_HASH = '$2a$12$lGvqOGmc/qNq1t48VMX7EOl4R.wwjA9EZjWSHqrsbzsv2.tPoAHQu';

export const authService = {
  async login(input: LoginInput, meta?: { ipAddress?: string; userAgent?: string }) {
    const admin = await prisma.admin.findFirst({ where: { email: { equals: input.email, mode: 'insensitive' } } });
    const ok = await comparePassword(input.password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !ok) throw AppError.unauthorized('Invalid email or password');
    if (!admin.isActive) throw AppError.unauthorized('Account is deactivated');

    const { token, expiresAt } = signAdminToken({ sub: admin.id, email: admin.email, role: admin.role });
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
      accessToken: token,
      expiresAt,
    };
  },
};
