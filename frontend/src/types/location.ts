export interface Division {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  districts?: District[];
}
export interface District {
  id: string;
  name: string;
  slug: string;
  divisionId: string;
  isActive: boolean;
  division?: Division;
  /** Visible listings; present in the location tree only. */
  propertyCount?: number;
  upazilas?: Upazila[];
}
export interface Upazila {
  id: string;
  name: string;
  slug: string;
  districtId: string;
  isActive: boolean;
  district?: District;
  areas?: Area[];
}
export interface Area {
  id: string;
  name: string;
  slug: string;
  upazilaId: string;
  isActive: boolean;
  upazila?: Upazila;
}
