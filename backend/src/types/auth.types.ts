import { AdminRole } from '@prisma/client';

export interface AdminSafe {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginResponse {
  admin: Omit<AdminSafe, 'createdAt' | 'updatedAt'> & { id: string };
  accessToken: string;
}
