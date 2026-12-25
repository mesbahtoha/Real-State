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
  upazilas?: Upazila[];
}
export interface Upazila {
  id: string;
  name: string;
  slug: string;
  districtId: string;
  isActive: boolean;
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
