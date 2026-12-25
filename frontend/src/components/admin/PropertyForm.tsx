'use client';

import { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Panel } from '@/components/admin/AdminKit';
import { ImageManager } from '@/components/admin/ImageManager';
import { PhotoDrop } from '@/components/admin/PhotoDrop';
import { LocationPicker } from '@/components/admin/LocationPicker';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { SmartImage } from '@/components/ui/SmartImage';
import { Textarea } from '@/components/ui/Textarea';
import { useT } from '@/i18n/client';
import { apiErrorMessage } from '@/lib/axios';
import { PRICE_TYPE_LABELS, PURPOSE_LABELS, STATUS_LABELS, toOptions } from '@/lib/constants';
import { prepareImage } from '@/lib/image';
import { formatPrice, plural } from '@/lib/utils';
import { propertySchema, type PropertyPayload } from '@/schemas/property.schema';
import { amenityService, categoryService, propertyTypeService } from '@/services/category.service';
import { propertyService } from '@/services/property.service';
import type { Property } from '@/types/property';

const TEXT = ['facing', 'shortDescription', 'description', 'address', 'videoUrl', 'seoTitle', 'seoDescription'] as const;
const NUMBERS = ['price', 'areaSqft', 'bedrooms', 'bathrooms', 'balconies', 'floorNumber', 'totalFloors', 'parkingSpaces', 'yearBuilt', 'latitude', 'longitude'] as const;
const LIST = '/admin/dashboard/properties';

type FormValues = Record<(typeof TEXT)[number] | (typeof NUMBERS)[number], string> &
  Pick<PropertyPayload, 'title' | 'categoryId' | 'propertyTypeId' | 'purpose' | 'status' | 'priceType' | 'areaId' | 'isFeatured' | 'isVerified' | 'amenityIds'>;

function toForm(p?: Property): FormValues {
  const optional = Object.fromEntries([...TEXT, ...NUMBERS].map((k) => [k, p?.[k] == null ? '' : String(p[k])])) as Record<
    (typeof TEXT)[number] | (typeof NUMBERS)[number],
    string
  >;
  return {
    ...optional,
    title: p?.title ?? '',
    categoryId: p?.categoryId ?? '',
    propertyTypeId: p?.propertyTypeId ?? '',
    purpose: p?.purpose ?? 'SALE',
    status: p?.status ?? 'DRAFT',
    priceType: (p?.priceType as FormValues['priceType']) ?? 'FIXED',
    areaId: p?.areaId ?? null,
    isFeatured: p?.isFeatured ?? false,
    isVerified: p?.isVerified ?? false,
    amenityIds: p?.amenities?.map((a) => a.amenity.id) ?? [],
  };
}

export function PropertyForm({ property }: { property?: Property }) {
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const [images, setImages] = useState(property?.images ?? []);
  /** Photos chosen before a new listing exists. They are sent right after it is saved. */
  const [waiting, setWaiting] = useState<Array<{ file: File; preview: string }>>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const categories = useQuery({ queryKey: ['admin-categories'], queryFn: categoryService.adminList });
  const types = useQuery({ queryKey: ['admin-property-types'], queryFn: propertyTypeService.adminList });
  const amenities = useQuery({ queryKey: ['admin-amenities'], queryFn: amenityService.adminList });

  const { register, handleSubmit, control, formState } = useForm<FormValues, unknown, PropertyPayload>({
    resolver: zodResolver(propertySchema) as any,
    defaultValues: toForm(property),
  });
  const { errors, isSubmitting, isDirty, isSubmitSuccessful } = formState;
  const unsaved = (isDirty || waiting.length > 0) && !isSubmitSuccessful;

  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  /** On a saved listing photos are stored as soon as they are chosen. */
  const addNow = async (files: File[]) => {
    if (!property) return;
    let sent = 0;
    try {
      for (const file of files) {
        setProgress(t(`Uploading photo ${sent + 1} of ${files.length}`));
        setImages(await propertyService.uploadImages(property.id, [await prepareImage(file)]));
        sent++;
      }
      toast.success(t('Added {noun}', { noun: t(plural(sent, 'photo')) }));
    } catch (e) {
      toast.error(`${sent ? `${t(`Added ${sent} of ${files.length}.`)} ` : ''}${t(apiErrorMessage(e))}`);
    } finally {
      setProgress(null);
      void qc.invalidateQueries({ queryKey: ['admin-properties'] });
    }
  };

  const save = async (payload: PropertyPayload) => {
    let saved: Property;
    try {
      saved = property ? await propertyService.update(property.id, payload) : await propertyService.create(payload);
    } catch (e) {
      toast.error(t(apiErrorMessage(e)));
      // Tells react-hook-form that this attempt failed, so the form still counts as unsaved.
      throw e;
    }
    let sent = 0;
    try {
      for (const { file } of waiting) {
        setProgress(t(`Uploading photo ${sent + 1} of ${waiting.length}`));
        await propertyService.uploadImages(saved.id, [await prepareImage(file)]);
        sent++;
      }
      toast.success(t(property ? 'Saved changes' : 'Added property'));
    } catch (e) {
      // The listing itself is safe; say which part is missing and stay where photos can be added again.
      toast.error(`${t('Saved the property, but {photos} did not upload.', { photos: t(plural(waiting.length - sent, 'photo')) })} ${t(apiErrorMessage(e))}`);
    }
    await Promise.all(['admin-properties', 'dashboard'].map((k) => qc.invalidateQueries({ queryKey: [k] })));
    router.push(sent < waiting.length && !property ? `${LIST}/${saved.id}/edit` : LIST);
  };

  const [price, priceType] = useWatch({ control, name: ['price', 'priceType'] });
  const named = (rows?: Array<{ id: string; name: string; isActive: boolean }>, keep?: string) =>
    (rows ?? []).filter((r) => r.isActive || r.id === keep).map((r) => ({ label: r.name, value: r.id }));
  const number = (name: (typeof NUMBERS)[number], label: string, hint?: string) => (
    <Input label={label} hint={hint} inputMode="decimal" autoComplete="off" error={errors[name]?.message} {...register(name)} />
  );

  return (
    <form
      noValidate
      aria-label={t(property ? 'Edit property' : 'Add property')}
      onSubmit={(e) =>
        handleSubmit(save, () => {
          toast.error(t('Some fields need another look'));
        })(e).catch(() => {})
      }
      className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="min-w-0 space-y-6">
        <Panel title="Photos" description={property ? 'Photos are saved as soon as you add them.' : 'The first photo is the cover. They upload when you save.'}>
          <div className="space-y-4">
            {property && <ImageManager propertyId={property.id} images={images} onChange={setImages} />}
            {!!waiting.length && (
              <ul aria-label={t('Photos to upload')} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {waiting.map((w, i) => (
                  <li key={w.preview} className="overflow-hidden rounded-md border border-line">
                    <div className="relative aspect-[4/3] bg-mist-deep">
                      <SmartImage src={w.preview} alt={`${t(`Photo ${i + 1}`)}: ${w.file.name}`} fill className="object-cover" />
                      {i === 0 && <span className="absolute left-2 top-2 rounded bg-sun text-onsun px-2 py-0.5 text-sm font-semibold">{t('Cover')}</span>}
                    </div>
                    <div className="flex justify-between">
                      <Button variant="ghost" size="sm" className="px-2.5" aria-label={t(`Use photo ${i + 1} as cover`)} title={t('Use as cover')} disabled={i === 0 || isSubmitting} onClick={() => setWaiting([w, ...waiting.filter((x) => x !== w)])}>
                        <Star className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="px-2.5 text-flame"
                        aria-label={t(`Remove photo ${i + 1}`)}
                        title={t('Remove')}
                        disabled={isSubmitting}
                        onClick={() => {
                          URL.revokeObjectURL(w.preview);
                          setWaiting(waiting.filter((x) => x !== w));
                        }}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <PhotoDrop
              label="Add photos"
              hint="Click to choose, or drop them here. JPEG, PNG or WebP; large photos are made smaller for you."
              busy={progress}
              onFiles={(files) => (property ? void addNow(files) : setWaiting([...waiting, ...files.map((file) => ({ file, preview: URL.createObjectURL(file) }))]))}
            />
            <Input label="Video address" inputMode="url" placeholder="https://" error={errors.videoUrl?.message} {...register('videoUrl')} />
          </div>
        </Panel>

        <Panel title="Basics">
          <div className="space-y-4">
            <Input label="Title" required error={errors.title?.message} placeholder="3-bedroom flat near Banani lake" {...register('title')} />
            <div className="grid gap-4 sm:grid-cols-3">
              <Select label="Category" required placeholder="Choose" options={named(categories.data, property?.categoryId)} error={errors.categoryId?.message} key={`c${categories.isSuccess}`} {...register('categoryId')} />
              <Select label="Type" required placeholder="Choose" options={named(types.data, property?.propertyTypeId)} error={errors.propertyTypeId?.message} key={`t${types.isSuccess}`} {...register('propertyTypeId')} />
              <Select label="Purpose" options={toOptions(PURPOSE_LABELS)} {...register('purpose')} />
            </div>
            <Textarea label="Short description" rows={2} hint="One or two sentences, also used in search results." error={errors.shortDescription?.message} {...register('shortDescription')} />
            <Textarea label="Full description" rows={8} error={errors.description?.message} {...register('description')} />
          </div>
        </Panel>

        <Panel title="Price">
          <div className="grid gap-4 sm:grid-cols-2">
            {number('price', 'Price in taka', /^\d+(\.\d+)?$/.test(price) ? t('Shown as {price}', { price: t(formatPrice(price, priceType)) }) : 'Digits only. Leave empty for “Call for price”.')}
            <Select label="Price is" options={toOptions(PRICE_TYPE_LABELS)} {...register('priceType')} />
          </div>
        </Panel>

        <Panel title="Details" description="Leave empty anything that does not apply. Floor and facing also draw the 3D building on the listing.">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {number('areaSqft', 'Size in sq ft')}
            {number('bedrooms', 'Bedrooms')}
            {number('bathrooms', 'Bathrooms')}
            {number('balconies', 'Balconies')}
            {number('floorNumber', 'Floor', '0 is the ground floor')}
            {number('totalFloors', 'Floors in building')}
            <Input label="Faces" placeholder="South-east" error={errors.facing?.message} {...register('facing')} />
            {number('parkingSpaces', 'Parking spaces')}
            {number('yearBuilt', 'Year built')}
          </div>
        </Panel>

        <Panel title="Location">
          <Controller control={control} name="areaId" render={({ field }) => <LocationPicker area={property?.area} value={field.value} onChange={field.onChange} />} />
          <div className="mt-4 space-y-4">
            <Input label="Address" error={errors.address?.message} {...register('address')} />
            <div className="grid grid-cols-2 gap-4">
              {number('latitude', 'Latitude', 'For the map link')}
              {number('longitude', 'Longitude')}
            </div>
          </div>
        </Panel>

        <Panel title="Amenities">
          <Controller
            control={control}
            name="amenityIds"
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
                {named(amenities.data).map((a) => (
                  <label key={a.value} className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      className="h-5 w-5 accent-pond"
                      checked={field.value.includes(a.value)}
                      onChange={(e) => field.onChange(e.target.checked ? [...field.value, a.value] : field.value.filter((x) => x !== a.value))}
                    />
                    {t(a.label)}
                  </label>
                ))}
              </div>
            )}
          />
        </Panel>

        <Panel title="Search engines" description="Leave empty to use the title and short description.">
          <div className="space-y-4">
            <Input label="Search title" error={errors.seoTitle?.message} {...register('seoTitle')} />
            <Textarea label="Search description" rows={2} error={errors.seoDescription?.message} {...register('seoDescription')} />
          </div>
        </Panel>
      </div>

      <Panel title="Publishing" className="xl:sticky xl:top-20">
        <div className="space-y-4">
          <Select label="Status" options={toOptions(STATUS_LABELS)} hint="Drafts and archived listings are hidden from visitors." {...register('status')} />
          <label className="flex items-center gap-2.5 font-medium">
            <input type="checkbox" className="h-5 w-5 accent-pond" {...register('isFeatured')} /> {t('Feature on the homepage')}
          </label>
          <label className="flex items-center gap-2.5 font-medium">
            <input type="checkbox" className="h-5 w-5 accent-pond" {...register('isVerified')} /> {t('We have verified the details')}
          </label>
          <Button type="submit" className="w-full" loading={isSubmitting}>
            {progress && isSubmitting ? progress : t(property ? 'Save changes' : 'Add property')}
          </Button>
          <ButtonLink href={LIST} variant="ghost" className="w-full">
            {t('Cancel')}
          </ButtonLink>
        </div>
      </Panel>
    </form>
  );
}
