export type { Category } from './property';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'INTERESTED' | 'FOLLOW_UP' | 'CLOSED' | 'CANCELLED';
export interface Lead {
  id: string;
  propertyId?: string | null;
  name: string;
  phone: string;
  email?: string | null;
  message?: string | null;
  status: LeadStatus;
  source?: string | null;
  whatsappClicked: boolean;
  createdAt: string;
  property?: { id: string; propertyId: string; title: string; slug: string } | null;
}
export type VisitStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export interface VisitRequest {
  id: string;
  propertyId?: string | null;
  name: string;
  phone: string;
  email?: string | null;
  preferredDate?: string | null;
  preferredTime?: string | null;
  message?: string | null;
  status: VisitStatus;
  createdAt: string;
  property?: { id: string; propertyId: string; title: string; slug: string } | null;
}
