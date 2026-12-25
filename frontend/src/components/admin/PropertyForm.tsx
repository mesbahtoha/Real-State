'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { propertySchema, type PropertyInput } from '@/schemas/property.schema';
import { propertyService } from '@/services/property.service';
import { categoryService, amenityService } from '@/services/category.service';
import { locationService } from '@/services/location.service';
import { apiErrorMessage } from '@/lib/axios';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';

function LocationFields({ watch, setValue }: any) {
  const divisionId = watch('__divisionId');
  const districtId = watch('__districtId');
  const upazilaId = watch('__upazilaId');
  const { data: divisions } = useQuery({ queryKey: ['divisions'], queryFn: locationService.divisions });
  const { data: districts } = useQuery({ queryKey: ['districts', divisionId], queryFn: () => locationService.districts(divisionId), enabled: !!divisionId });
  const { data: upazilas } = useQuery({ queryKey: ['upazilas', districtId], queryFn: () => locationService.upazilas(districtId), enabled: !!districtId });
  const { data: areas } = useQuery({ queryKey: ['areas', upazilaId], queryFn: () => locationService.areas(upazilaId), enabled: !!upazilaId });
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Select label="Division" value={divisionId ?? ''} onChange={(e) => { setValue('__divisionId', e.target.value); setValue('__districtId', ''); setValue('__upazilaId', ''); setValue('areaId', ''); }} placeholder="Select division" options={(divisions ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
      <Select label="District" value={districtId ?? ''} onChange={(e) => { setValue('__districtId', e.target.value); setValue('__upazilaId', ''); setValue('areaId', ''); }} placeholder="Select district" options={(districts ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
      <Select label="Upazila" value={upazilaId ?? ''} onChange={(e) => { setValue('__upazilaId', e.target.value); setValue('areaId', ''); }} placeholder="Select upazila" options={(upazilas ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
      <Select label="Area" value={watch('areaId') ?? ''} onChange={(e) => setValue('areaId', e.target.value)} placeholder="Select area" options={(areas ?? []).map((d: any) => ({ label: d.name, value: d.id }))} />
    </div>
  );
}

export function PropertyForm({ initial, id }: { initial?: Partial<PropertyInput & { __divisionId?: string; __districtId?: string; __upazilaId?: string }>; id?: string }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const { register, handleSubmit, watch, setValue, formState } = useForm<any>({
    resolver: zodResolver(propertySchema),
    defaultValues: { status: 'DRAFT', priceType: 'FIXED', purpose: 'SALE', isFeatured: false, isVerified: false, amenityIds: [], ...initial },
  });
  const { data: categories } = useQuery({ queryKey: ['admin-categories'], queryFn: categoryService.adminList });
  const { data: amenities } = useQuery({ queryKey: ['admin-amenities'], queryFn: amenityService.adminList });

  const onSubmit = async (values: any) => {
    const { __divisionId, __districtId, __upazilaId, ...payload } = values;
    Object.keys(payload).forEach((k) => {
      if (payload[k] === '' || payload[k] === undefined) delete payload[k];
    });
    try {
      let propId = id;
      if (!id) {
        const created = await propertyService.create(payload);
        propId = created.id;
        toast.success('Property created');
      } else {
        await propertyService.update(id, payload);
        toast.success('Property updated');
      }
      if (files.length && propId) {
        await propertyService.uploadImages(propId, files);
        toast.success('Images uploaded');
      }
      router.push('/admin/dashboard/properties');
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const amenityIds: string[] = watch('amenityIds') ?? [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" aria-label={id ? 'Edit property' : 'New property'}>
      <section className="space-y-3 rounded-xl border border-border bg-white p-4" aria-labelledby="basic-h">
        <h2 id="basic-h" className="font-semibold">Basic Information</h2>
        <Input label="Title" required error={formState.errors.title?.message as string} {...register('title')} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select label="Category" {...register('categoryId')} placeholder="Select" options={(categories ?? []).map((c: any) => ({ label: c.name, value: c.id }))} error={formState.errors.categoryId?.message as string} />
          <Input label="Property Type ID" placeholder="Use type list below" {...register('propertyTypeId')} error={formState.errors.propertyTypeId?.message as string} />
          <Select label="Purpose" {...register('purpose')} options={[{ label: 'Sale', value: 'SALE' }, { label: 'Rent', value: 'RENT' }, { label: 'Lease', value: 'LEASE' }]} />
          <Select label="Status" {...register('status')} options={['DRAFT', 'PUBLISHED', 'SOLD', 'RENTED', 'ARCHIVED'].map((s) => ({ label: s, value: s }))} />
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-white p-4" aria-labelledby="price-h">
        <h2 id="price-h" className="font-semibold">Pricing</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label="Price" type="number" {...register('price')} />
          <Select label="Price Type" {...register('priceType')} options={['FIXED', 'NEGOTIABLE', 'PER_MONTH', 'PER_SQFT', 'CALL_FOR_PRICE'].map((s) => ({ label: s, value: s }))} />
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-white p-4" aria-labelledby="det-h">
        <h2 id="det-h" className="font-semibold">Property Details</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Input label="Bedrooms" type="number" {...register('bedrooms')} />
          <Input label="Bathrooms" type="number" {...register('bathrooms')} />
          <Input label="Balconies" type="number" {...register('balconies')} />
          <Input label="Area (sqft)" type="number" step="any" {...register('areaSqft')} />
          <Input label="Floor" type="number" {...register('floorNumber')} />
          <Input label="Total Floors" type="number" {...register('totalFloors')} />
          <Input label="Parking" type="number" {...register('parkingSpaces')} />
          <Input label="Year Built" type="number" {...register('yearBuilt')} />
        </div>
        <Input label="Facing" {...register('facing')} />
        <Textarea label="Short Description" {...register('shortDescription')} />
        <Textarea label="Full Description" {...register('description')} />
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-white p-4" aria-labelledby="loc-h">
        <h2 id="loc-h" className="font-semibold">Location</h2>
        <LocationFields watch={watch} setValue={setValue} />
        <Input label="Address" {...register('address')} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Latitude" type="number" step="any" {...register('latitude')} />
          <Input label="Longitude" type="number" step="any" {...register('longitude')} />
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-white p-4" aria-labelledby="am-h">
        <h2 id="am-h" className="font-semibold">Amenities</h2>
        <div className="flex flex-wrap gap-2">
          {(amenities ?? []).map((a: any) => (
            <label key={a.id} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-3 py-1 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10">
              <input
                type="checkbox"
                className="accent-primary"
                checked={amenityIds.includes(a.id)}
                onChange={(e) => {
                  const next = e.target.checked ? [...amenityIds, a.id] : amenityIds.filter((x) => x !== a.id);
                  setValue('amenityIds', next);
                }}
              />
              {a.name}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-white p-4" aria-labelledby="img-h">
        <h2 id="img-h" className="font-semibold">Images</h2>
        <label htmlFor="prop-images" className="block text-sm font-medium">Upload (JPEG/PNG/WEBP, max 5MB each)</label>
        <input id="prop-images" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} className="text-sm" />
        {!!files.length && <p className="text-sm text-slate-500">{files.length} file(s) selected</p>}
        <Input label="Video URL" {...register('videoUrl')} error={formState.errors.videoUrl?.message as string} />
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-white p-4" aria-labelledby="seo-h">
        <h2 id="seo-h" className="font-semibold">SEO & Publishing</h2>
        <Input label="SEO Title" {...register('seoTitle')} />
        <Textarea label="SEO Description" {...register('seoDescription')} />
        <div className="flex gap-4 text-sm">
          <label className="inline-flex items-center gap-1"><input type="checkbox" {...register('isFeatured')} className="accent-primary" /> Featured</label>
          <label className="inline-flex items-center gap-1"><input type="checkbox" {...register('isVerified')} className="accent-primary" /> Verified</label>
        </div>
      </section>

      <Button type="submit" loading={formState.isSubmitting}>{id ? 'Update Property' : 'Create Property'}</Button>
    </form>
  );
}
