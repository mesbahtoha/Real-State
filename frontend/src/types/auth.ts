export interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR';
}
export interface AuthResponse {
  admin: Admin;
  accessToken: string;
}
