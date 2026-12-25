/**
 * Sample listings for local development and automated tests.
 *   npm run prisma:seed:demo              add them
 *   npm run prisma:seed:demo -- --remove  take them out again
 * Every listing has a DEMO- id, so real data is never touched.
 */
import 'dotenv/config';
import { PrismaClient, Prisma } from '@prisma/client';
import { toSlug } from '../src/utils/slug';

const prisma = new PrismaClient();

const AREAS: Array<[district: string, upazila: string, areas: string[]]> = [
  ['dhaka', 'Gulshan', ['Gulshan 2', 'Banani', 'Baridhara']],
  ['dhaka', 'Dhanmondi', ['Dhanmondi', 'Lalmatia']],
  ['dhaka', 'Uttara', ['Sector 7', 'Sector 13']],
  ['gazipur', 'Kaliakair', ['Chandra']],
  ['chattogram', 'Panchlaish', ['Khulshi', 'Nasirabad']],
  ['sylhet', 'Sylhet Sadar', ['Zindabazar']],
];

type Demo = Omit<Prisma.PropertyUncheckedCreateInput, 'propertyId' | 'slug' | 'categoryId' | 'propertyTypeId' | 'areaId'> & {
  category: string;
  type: string;
  area: string;
  amenities: string[];
};

const LISTINGS: Demo[] = [
  { title: 'South-facing flat beside Gulshan Lake', category: 'residential', type: 'apartment', area: 'gulshan-2', purpose: 'SALE', price: 32500000, priceType: 'NEGOTIABLE', areaSqft: 2450, bedrooms: 4, bathrooms: 4, balconies: 3, floorNumber: 7, totalFloors: 10, parkingSpaces: 2, facing: 'South', yearBuilt: 2021, address: 'Road 71, Gulshan 2, Dhaka', isFeatured: true, isVerified: true, amenities: ['parking', 'lift', 'security', 'generator'], shortDescription: 'Four bedrooms with the drawing room and master bedroom opening south to the lake.', description: 'The flat takes the whole south side of the seventh floor, so the drawing room and two bedrooms get the breeze from the lake.\n\nThe kitchen has a separate service entrance and a utility balcony. Two covered parking spaces are included in the price.' },
  { title: 'Family flat near Dhanmondi 27', category: 'residential', type: 'apartment', area: 'dhanmondi', purpose: 'RENT', price: 65000, priceType: 'PER_MONTH', areaSqft: 1650, bedrooms: 3, bathrooms: 3, balconies: 2, floorNumber: 4, totalFloors: 9, parkingSpaces: 1, facing: 'East', yearBuilt: 2016, address: 'Road 27 (old), Dhanmondi, Dhaka', isFeatured: true, isVerified: true, amenities: ['parking', 'lift', 'security'], shortDescription: 'Three bedrooms on a quiet side road, walking distance from schools.', description: 'Morning light in every bedroom. Service charge covers the lift, guard and common electricity.' },
  { title: 'Corner office floor on Kemal Ataturk Avenue', category: 'commercial', type: 'office', area: 'banani', purpose: 'LEASE', price: 120, priceType: 'PER_SQFT', areaSqft: 4200, bathrooms: 4, floorNumber: 11, totalFloors: 14, parkingSpaces: 5, facing: 'West', yearBuilt: 2019, address: 'Kemal Ataturk Avenue, Banani, Dhaka', isFeatured: true, amenities: ['parking', 'lift', 'security', 'cctv', 'generator'], shortDescription: 'An open floor plate with two lift lobbies and full generator backup.', description: 'Bare-shell handover. The landlord allows a two-month fit-out period before rent starts.' },
  { title: 'Five katha plot in Sector 13', category: 'land', type: 'land', area: 'sector-13', purpose: 'SALE', price: 47500000, priceType: 'FIXED', areaSqft: 3600, facing: 'North', address: 'Road 8, Sector 13, Uttara, Dhaka', isFeatured: true, isVerified: true, amenities: [], shortDescription: 'A level, walled plot on a 30-foot road.', description: 'Boundary wall complete, with gas and water lines at the gate.' },
  { title: 'Duplex house with garden in Khulshi', category: 'luxury', type: 'house', area: 'khulshi', purpose: 'SALE', price: 68000000, priceType: 'NEGOTIABLE', areaSqft: 5200, bedrooms: 5, bathrooms: 6, balconies: 4, totalFloors: 2, parkingSpaces: 3, facing: 'South', yearBuilt: 2014, address: 'Road 3, South Khulshi, Chattogram', isFeatured: true, isVerified: true, amenities: ['parking', 'security', 'cctv', 'generator', 'swimming-pool'], shortDescription: 'A hillside duplex with a lawn, a pool and a separate guest suite.', description: 'The living floor opens to the lawn. Four bedrooms upstairs share a long south balcony.' },
  { title: 'Ground-floor shop in Zindabazar', category: 'commercial', type: 'shop', area: 'zindabazar', purpose: 'RENT', price: 38000, priceType: 'PER_MONTH', areaSqft: 420, bathrooms: 1, floorNumber: 0, totalFloors: 6, facing: 'East', yearBuilt: 2011, address: 'Zindabazar Road, Sylhet', amenities: ['security', 'generator'], isFeatured: true, shortDescription: 'A 14-foot shopfront on the main road.', description: 'Suitable for clothing, pharmacy or electronics. Six months advance.' },
  { title: 'Two-bedroom starter flat in Uttara', category: 'residential', type: 'apartment', area: 'sector-7', purpose: 'SALE', price: 8900000, priceType: 'NEGOTIABLE', areaSqft: 1120, bedrooms: 2, bathrooms: 2, balconies: 2, floorNumber: 5, totalFloors: 8, parkingSpaces: 1, facing: 'South', yearBuilt: 2018, address: 'Road 18, Sector 7, Uttara, Dhaka', amenities: ['parking', 'lift'], isVerified: true, shortDescription: 'A compact flat ten minutes from the metro station.' },
  { title: 'Furnished flat for rent in Baridhara', category: 'luxury', type: 'apartment', area: 'baridhara', purpose: 'RENT', price: 180000, priceType: 'PER_MONTH', areaSqft: 2900, bedrooms: 3, bathrooms: 4, balconies: 2, floorNumber: 3, totalFloors: 7, parkingSpaces: 2, facing: 'South', yearBuilt: 2022, address: 'Park Road, Baridhara, Dhaka', amenities: ['parking', 'lift', 'security', 'cctv', 'generator', 'gym'], isVerified: true, shortDescription: 'Fully furnished, with a rooftop garden and gym.' },
  { title: 'Roadside land near Chandra', category: 'land', type: 'land', area: 'chandra', purpose: 'SALE', priceType: 'CALL_FOR_PRICE', areaSqft: 21780, address: 'Dhaka–Tangail Highway, Chandra, Gazipur', amenities: [], shortDescription: 'Half an acre with highway frontage, suited to a warehouse.' },
  { title: 'Top-floor flat in Lalmatia', category: 'residential', type: 'apartment', area: 'lalmatia', purpose: 'RENT', price: 42000, priceType: 'PER_MONTH', areaSqft: 1300, bedrooms: 3, bathrooms: 2, balconies: 1, floorNumber: 6, totalFloors: 6, facing: 'North', yearBuilt: 2008, address: 'Block D, Lalmatia, Dhaka', status: 'RENTED', amenities: ['lift'], shortDescription: 'Roof access comes with the flat.' },
  { title: 'Hill-view flat in Nasirabad', category: 'residential', type: 'apartment', area: 'nasirabad', purpose: 'SALE', price: 12400000, priceType: 'FIXED', areaSqft: 1580, bedrooms: 3, bathrooms: 3, balconies: 2, floorNumber: 9, totalFloors: 12, parkingSpaces: 1, facing: 'South-East', yearBuilt: 2020, address: 'Nasirabad Housing Society, Chattogram', amenities: ['parking', 'lift', 'security', 'generator'], shortDescription: 'Ninth-floor views over the Batali hills.' },
  { title: 'Garden villa in Baridhara', category: 'luxury', type: 'villa', area: 'baridhara', purpose: 'LEASE', price: 450000, priceType: 'PER_MONTH', areaSqft: 7400, bedrooms: 6, bathrooms: 7, balconies: 5, totalFloors: 3, parkingSpaces: 4, facing: 'South', yearBuilt: 2012, address: 'Road 9, Baridhara, Dhaka', amenities: ['parking', 'security', 'cctv', 'generator', 'swimming-pool', 'gym'], isVerified: true, shortDescription: 'A three-storey villa set back behind mature trees.' },
  { title: 'Unlisted draft for admin testing', category: 'residential', type: 'apartment', area: 'dhanmondi', purpose: 'SALE', price: 9900000, status: 'DRAFT', amenities: [] },
];

const FAQS = [
  ['How do I book a visit?', 'Open a listing, choose “Book a visit”, and pick a day and time. We call the number you give us to confirm it.'],
  ['What does the “Verified” mark mean?', 'Someone on our team has checked the listing details with the owner before publishing it.'],
  ['Can I negotiate the price?', 'Listings marked “Negotiable” are open to offers. Send an inquiry with your offer and we pass it to the owner.'],
];

async function main() {
  if (process.argv.includes('--remove')) {
    const { count } = await prisma.property.deleteMany({ where: { propertyId: { startsWith: 'DEMO-' } } });
    await prisma.fAQ.deleteMany({ where: { question: { in: FAQS.map(([q]) => q) } } });
    console.log(`Removed ${count} demo listings`);
    return;
  }

  const areaIds = new Map<string, string>();
  for (const [districtSlug, upazilaName, areas] of AREAS) {
    const district = await prisma.district.findFirst({ where: { slug: districtSlug } });
    if (!district) throw new Error(`District "${districtSlug}" is missing. Run "npm run prisma:seed" first.`);
    const upazila = await prisma.upazila.upsert({
      where: { districtId_slug: { districtId: district.id, slug: toSlug(upazilaName) } },
      update: {},
      create: { districtId: district.id, name: upazilaName, slug: toSlug(upazilaName) },
    });
    for (const name of areas) {
      const slug = toSlug(name);
      const area = await prisma.area.upsert({
        where: { upazilaId_slug: { upazilaId: upazila.id, slug } },
        update: {},
        create: { upazilaId: upazila.id, name, slug },
      });
      areaIds.set(slug, area.id);
    }
  }

  for (const [i, { category, type, area, amenities, ...data }] of LISTINGS.entries()) {
    const propertyId = `DEMO-${String(i + 1).padStart(6, '0')}`;
    await prisma.property.upsert({
      where: { propertyId },
      update: {},
      create: {
        status: 'PUBLISHED',
        ...data,
        propertyId,
        slug: toSlug(data.title),
        publishedAt: new Date(),
        // Spread creation times so "newest" has a stable order.
        createdAt: new Date(Date.now() - i * 60 * 60 * 1000),
        categoryId: (await prisma.category.findUniqueOrThrow({ where: { slug: category } })).id,
        propertyTypeId: (await prisma.propertyType.findUniqueOrThrow({ where: { slug: type } })).id,
        areaId: areaIds.get(area),
        amenities: { create: (await prisma.amenity.findMany({ where: { slug: { in: amenities } } })).map((a) => ({ amenityId: a.id })) },
      } as Prisma.PropertyUncheckedCreateInput,
    });
  }

  for (const [i, [question, answer]] of FAQS.entries()) {
    if (!(await prisma.fAQ.findFirst({ where: { question } }))) {
      await prisma.fAQ.create({ data: { question, answer, sortOrder: i } });
    }
  }
  console.log(`Demo data ready: ${LISTINGS.length} listings`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
