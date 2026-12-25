/**
 * Sample content, so the site and the admin area can be judged with everything filled in.
 *   npm run prisma:seed:demo              add it
 *   npm run prisma:seed:demo -- --remove  take it out again
 * Listings have a DEMO- id. Texts and settings are filled only where nothing has been written yet,
 * and removed only where they still say exactly what this file wrote, so real data is never touched.
 * Photos are in frontend/public/demo (from unsplash.com, free to use).
 */
import 'dotenv/config';
import type { Prisma } from '@prisma/client';
import { prisma } from '../src/config/database';
import { toSlug } from '../src/utils/slug';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const photo = (name: string) => `/demo/${name}.webp`;

const AREAS: Array<[district: string, upazila: string, areas: string[]]> = [
  ['Dhaka', 'Gulshan', ['Gulshan 2', 'Banani', 'Baridhara']],
  ['Dhaka', 'Dhanmondi', ['Dhanmondi', 'Lalmatia']],
  ['Dhaka', 'Uttara', ['Sector 7', 'Sector 13']],
  ['Dhaka', 'Badda', ['Bashundhara']],
  ['Gazipur', 'Kaliakair', ['Chandra']],
  ['Chattogram', 'Panchlaish', ['Khulshi', 'Nasirabad']],
  ["Cox's Bazar", "Cox's Bazar Sadar", ['Kolatoli']],
  ['Sylhet', 'Sylhet Sadar', ['Zindabazar']],
  ['Khulna', 'Rupsha', ['Naihati']],
  ['Rajshahi', 'Motihar', ['Binodpur']],
];

/** What each photo shows, read out to visitors who cannot see it. */
const ALT: Record<string, string> = {
  living: 'Living room', dining: 'Dining space', kitchen: 'Kitchen', bed: 'Bedroom', bath: 'Bathroom', house: 'The house from outside',
  villa: 'The villa and its pool', tower: 'The building from the street', office: 'Office floor', shop: 'Inside the shop', land: 'The land', gym: 'Gym',
};

type Demo = Omit<Prisma.PropertyUncheckedCreateInput, 'propertyId' | 'slug' | 'categoryId' | 'propertyTypeId' | 'areaId' | 'images'> & {
  category: string;
  type: string;
  area: string;
  amenities: string[];
  /** The first one is the cover. */
  photos: string[];
};

const TOUR = 'https://www.youtube.com/results?search_query=apartment+tour+dhaka';

const LISTINGS: Demo[] = [
  { title: 'South-facing flat beside Gulshan Lake', category: 'residential', type: 'apartment', area: 'gulshan-2', purpose: 'SALE', price: 32500000, priceType: 'NEGOTIABLE', areaSqft: 2450, bedrooms: 4, bathrooms: 4, balconies: 3, floorNumber: 7, totalFloors: 10, parkingSpaces: 2, facing: 'South', yearBuilt: 2021, address: 'Road 71, Gulshan 2, Dhaka', latitude: 23.7947, longitude: 90.4144, isFeatured: true, isVerified: true, amenities: ['parking', 'lift', 'security', 'generator', 'cctv', 'gas-line'], photos: ['living-1', 'dining-1', 'kitchen-1', 'bed-2', 'bed-1', 'bath-2', 'tower-4'], videoUrl: TOUR, seoTitle: '4-bedroom lake-side flat for sale in Gulshan 2', seoDescription: 'South-facing 2,450 sq ft flat on the 7th floor beside Gulshan Lake, with two parking spaces. See photos and book a visit.', shortDescription: 'Four bedrooms with the drawing room and master bedroom opening south to the lake.', description: 'The flat takes the whole south side of the seventh floor, so the drawing room and two bedrooms get the breeze from the lake.\n\nThe kitchen has a separate service entrance and a utility balcony. Two covered parking spaces are included in the price.\n\nThe building has a full-time guard, a generator for lifts and common lights, and a rooftop open to all residents.' },
  { title: 'Family flat near Dhanmondi 27', category: 'residential', type: 'apartment', area: 'dhanmondi', purpose: 'RENT', price: 65000, priceType: 'PER_MONTH', areaSqft: 1650, bedrooms: 3, bathrooms: 3, balconies: 2, floorNumber: 4, totalFloors: 9, parkingSpaces: 1, facing: 'East', yearBuilt: 2016, address: 'Road 27 (old), Dhanmondi, Dhaka', latitude: 23.7551, longitude: 90.3743, isFeatured: true, isVerified: true, amenities: ['parking', 'lift', 'security', 'gas-line'], photos: ['living-3', 'living-2', 'kitchen-2', 'bed-4', 'bath-1'], shortDescription: 'Three bedrooms on a quiet side road, walking distance from schools.', description: 'Morning light in every bedroom. Service charge covers the lift, guard and common electricity.\n\nTwo months advance. Families preferred.' },
  { title: 'Corner office floor on Kemal Ataturk Avenue', category: 'commercial', type: 'office', area: 'banani', purpose: 'LEASE', price: 120, priceType: 'PER_SQFT', areaSqft: 4200, bathrooms: 4, floorNumber: 11, totalFloors: 14, parkingSpaces: 5, facing: 'West', yearBuilt: 2019, address: 'Kemal Ataturk Avenue, Banani, Dhaka', latitude: 23.7937, longitude: 90.4043, isFeatured: true, amenities: ['parking', 'lift', 'security', 'cctv', 'generator', 'wi-fi'], photos: ['office-2', 'office-1', 'office-3', 'tower-3'], shortDescription: 'An open floor plate with two lift lobbies and full generator backup.', description: 'Bare-shell handover. The landlord allows a two-month fit-out period before rent starts.' },
  { title: 'Five katha plot in Sector 13', category: 'land', type: 'land', area: 'sector-13', purpose: 'SALE', price: 47500000, priceType: 'FIXED', areaSqft: 3600, facing: 'North', address: 'Road 8, Sector 13, Uttara, Dhaka', latitude: 23.8735, longitude: 90.388, isFeatured: true, isVerified: true, amenities: [], photos: ['land-1', 'land-3'], shortDescription: 'A level, walled plot on a 30-foot road.', description: 'Boundary wall complete, with gas and water lines at the gate.' },
  { title: 'Duplex house with garden in Khulshi', category: 'luxury', type: 'house', area: 'khulshi', purpose: 'SALE', price: 68000000, priceType: 'NEGOTIABLE', areaSqft: 5200, bedrooms: 5, bathrooms: 6, balconies: 4, totalFloors: 2, parkingSpaces: 3, facing: 'South', yearBuilt: 2014, address: 'Road 3, South Khulshi, Chattogram', latitude: 22.3629, longitude: 91.809, isFeatured: true, isVerified: true, amenities: ['parking', 'security', 'cctv', 'generator', 'swimming-pool', 'garden'], photos: ['house-3', 'house-2', 'living-8', 'living-5', 'kitchen-3', 'bed-3', 'bath-2'], videoUrl: TOUR, shortDescription: 'A hillside duplex with a lawn, a pool and a separate guest suite.', description: 'The living floor opens to the lawn. Four bedrooms upstairs share a long south balcony.\n\nThe guest suite has its own entrance and bathroom.' },
  { title: 'Ground-floor shop in Zindabazar', category: 'commercial', type: 'shop', area: 'zindabazar', purpose: 'RENT', price: 38000, priceType: 'PER_MONTH', areaSqft: 420, bathrooms: 1, floorNumber: 0, totalFloors: 6, facing: 'East', yearBuilt: 2011, address: 'Zindabazar Road, Sylhet', latitude: 24.896, longitude: 91.871, amenities: ['security', 'generator'], photos: ['shop-1', 'shop-3'], isFeatured: true, shortDescription: 'A 14-foot shopfront on the main road.', description: 'Suitable for clothing, pharmacy or electronics. Six months advance.' },
  { title: 'Two-bedroom starter flat in Uttara', category: 'residential', type: 'apartment', area: 'sector-7', purpose: 'SALE', price: 8900000, priceType: 'NEGOTIABLE', areaSqft: 1120, bedrooms: 2, bathrooms: 2, balconies: 2, floorNumber: 5, totalFloors: 8, parkingSpaces: 1, facing: 'South', yearBuilt: 2018, address: 'Road 18, Sector 7, Uttara, Dhaka', latitude: 23.869, longitude: 90.399, amenities: ['parking', 'lift', 'gas-line'], photos: ['living-7', 'living-6', 'bed-4', 'bath-1', 'tower-1'], isVerified: true, shortDescription: 'A compact flat ten minutes from the metro station.', description: 'Both bedrooms have a balcony, and the drawing and dining rooms are open to each other.\n\nBank loan is possible; the papers are ready to check.' },
  { title: 'Furnished flat for rent in Baridhara', category: 'luxury', type: 'apartment', area: 'baridhara', purpose: 'RENT', price: 180000, priceType: 'PER_MONTH', areaSqft: 2900, bedrooms: 3, bathrooms: 4, balconies: 2, floorNumber: 3, totalFloors: 7, parkingSpaces: 2, facing: 'South', yearBuilt: 2022, address: 'Park Road, Baridhara, Dhaka', latitude: 23.8, longitude: 90.422, amenities: ['parking', 'lift', 'security', 'cctv', 'generator', 'gym', 'garden', 'wi-fi'], photos: ['living-5', 'dining-1', 'kitchen-1', 'bed-3', 'bed-1', 'bath-2', 'gym-1'], isVerified: true, shortDescription: 'Fully furnished, with a rooftop garden and gym.', description: 'Everything in the photos stays, from the beds to the kitchen appliances. Cleaning twice a week is part of the rent.' },
  { title: 'Roadside land near Chandra', category: 'land', type: 'land', area: 'chandra', purpose: 'SALE', priceType: 'CALL_FOR_PRICE', areaSqft: 21780, address: 'Dhaka–Tangail Highway, Chandra, Gazipur', latitude: 24.048, longitude: 90.24, amenities: [], photos: ['land-3', 'land-1'], shortDescription: 'Half an acre with highway frontage, suited to a warehouse.' },
  { title: 'Top-floor flat in Lalmatia', category: 'residential', type: 'apartment', area: 'lalmatia', purpose: 'RENT', price: 42000, priceType: 'PER_MONTH', areaSqft: 1300, bedrooms: 3, bathrooms: 2, balconies: 1, floorNumber: 6, totalFloors: 6, facing: 'North', yearBuilt: 2008, address: 'Block D, Lalmatia, Dhaka', latitude: 23.756, longitude: 90.369, status: 'RENTED', amenities: ['lift'], photos: ['living-2', 'bed-4', 'kitchen-2'], shortDescription: 'Roof access comes with the flat.' },
  { title: 'Hill-view flat in Nasirabad', category: 'residential', type: 'apartment', area: 'nasirabad', purpose: 'SALE', price: 12400000, priceType: 'FIXED', areaSqft: 1580, bedrooms: 3, bathrooms: 3, balconies: 2, floorNumber: 9, totalFloors: 12, parkingSpaces: 1, facing: 'South-East', yearBuilt: 2020, address: 'Nasirabad Housing Society, Chattogram', latitude: 22.366, longitude: 91.823, amenities: ['parking', 'lift', 'security', 'generator'], photos: ['tower-1', 'living-4', 'living-7', 'bed-2', 'bath-1'], shortDescription: 'Ninth-floor views over the Batali hills.' },
  { title: 'Garden villa in Baridhara', category: 'luxury', type: 'villa', area: 'baridhara', purpose: 'LEASE', price: 450000, priceType: 'PER_MONTH', areaSqft: 7400, bedrooms: 6, bathrooms: 7, balconies: 5, totalFloors: 3, parkingSpaces: 4, facing: 'South', yearBuilt: 2012, address: 'Road 9, Baridhara, Dhaka', latitude: 23.8025, longitude: 90.4205, amenities: ['parking', 'security', 'cctv', 'generator', 'swimming-pool', 'gym', 'garden'], photos: ['villa-2', 'villa-1', 'villa-3', 'living-8', 'bed-3', 'gym-1'], isVerified: true, shortDescription: 'A three-storey villa set back behind mature trees.' },
  { title: 'Unlisted draft for admin testing', category: 'residential', type: 'apartment', area: 'dhanmondi', purpose: 'SALE', price: 9900000, status: 'DRAFT', amenities: [], photos: ['tower-4'] },
  { title: 'Family house in Bashundhara', category: 'residential', type: 'house', area: 'bashundhara', purpose: 'SALE', price: 55000000, priceType: 'FIXED', areaSqft: 4100, bedrooms: 5, bathrooms: 5, balconies: 3, totalFloors: 3, parkingSpaces: 2, facing: 'East', yearBuilt: 2017, address: 'Block C, Bashundhara R/A, Dhaka', latitude: 23.8193, longitude: 90.4345, status: 'SOLD', amenities: ['parking', 'security', 'garden'], photos: ['house-5', 'living-1', 'bed-2'], isVerified: true, shortDescription: 'Three floors for one family, close to the main gate.' },
  { title: 'Sea-side flat near Kolatoli Beach', category: 'luxury', type: 'apartment', area: 'kolatoli', purpose: 'SALE', price: 16500000, priceType: 'NEGOTIABLE', areaSqft: 1350, bedrooms: 2, bathrooms: 2, balconies: 2, floorNumber: 8, totalFloors: 12, parkingSpaces: 1, facing: 'West', yearBuilt: 2023, address: "Kolatoli Road, Cox's Bazar", latitude: 21.4167, longitude: 91.9833, amenities: ['parking', 'lift', 'security', 'swimming-pool', 'wi-fi'], photos: ['house-4', 'living-5', 'bed-1', 'bath-2'], isVerified: true, shortDescription: 'Five minutes on foot from the beach, with sunset from both balconies.' },
  { title: 'Riverside plot in Rupsha', category: 'land', type: 'land', area: 'naihati', purpose: 'SALE', price: 7200000, priceType: 'NEGOTIABLE', areaSqft: 7200, facing: 'South', address: 'Naihati, Rupsha, Khulna', latitude: 22.8, longitude: 89.585, amenities: [], photos: ['land-1'], shortDescription: 'Ten katha of high land, two minutes from the river road.' },
  { title: 'Quiet flat near Rajshahi University', category: 'residential', type: 'apartment', area: 'binodpur', purpose: 'RENT', price: 14000, priceType: 'PER_MONTH', areaSqft: 950, bedrooms: 2, bathrooms: 2, balconies: 1, floorNumber: 2, totalFloors: 5, facing: 'South', yearBuilt: 2015, address: 'Binodpur, Motihar, Rajshahi', latitude: 24.369, longitude: 88.641, amenities: ['security', 'wi-fi'], photos: ['living-6', 'kitchen-2', 'bed-4'], shortDescription: 'Two bedrooms on a side lane, suited to a small family or teachers.' },
  { title: 'Ready office suite in Uttara', category: 'commercial', type: 'office', area: 'sector-7', purpose: 'RENT', price: 95000, priceType: 'PER_MONTH', areaSqft: 1800, bathrooms: 2, floorNumber: 3, totalFloors: 9, parkingSpaces: 2, facing: 'North', yearBuilt: 2020, address: 'Sonargaon Janapath, Sector 7, Uttara, Dhaka', latitude: 23.8705, longitude: 90.3975, amenities: ['parking', 'lift', 'security', 'cctv', 'wi-fi'], photos: ['office-3', 'office-2', 'tower-4'], shortDescription: 'Desks, meeting room and internet are in place. Move in the same week.' },
  { title: 'Old superstore space, no longer offered', category: 'commercial', type: 'shop', area: 'dhanmondi', purpose: 'RENT', price: 210000, priceType: 'PER_MONTH', areaSqft: 2600, floorNumber: 1, totalFloors: 5, address: 'Satmasjid Road, Dhanmondi, Dhaka', status: 'ARCHIVED', amenities: ['generator'], photos: ['shop-2'], shortDescription: 'Kept for the record. Archived listings are hidden from visitors.' },
];

const FAQS = [
  ['How do I book a visit?', 'Open a listing, choose “Book a visit”, and pick a day and time. We call the number you give us to confirm it.'],
  ['What does the “Verified” mark mean?', 'Someone on our team has checked the listing details with the owner before publishing it.'],
  ['Can I negotiate the price?', 'Listings marked “Negotiable” are open to offers. Send an inquiry with your offer and we pass it to the owner.'],
  ['Do I pay anything to visit a property?', 'No. Visits are free, and you decide afterwards whether to go further.'],
  ['Which papers should I check before buying?', 'Ask for the title deed, the mutation papers, the latest land tax receipt and, for a flat, the approved building plan. Have a lawyer read them before you pay.'],
  ['Can you list my property?', 'Yes. Send its address, size and a few photos from the contact page, and we call you back.'],
];

// Marked as samples so they cannot be mistaken for real reviews if they reach a live site.
const TESTIMONIALS = [
  { name: 'Nusrat Jahan', designation: 'Bought a flat in Uttara (sample)', rating: 5, review: 'The floor and direction were exactly as shown on the site, so the first visit was enough to decide.' },
  { name: 'Tanvir Ahmed', designation: 'Rented an office in Banani (sample)', rating: 5, review: 'I sent one message in the evening and had two visits arranged by the next afternoon.' },
  { name: 'Farhana Akter', designation: 'Sold a plot in Khulna (sample)', rating: 4, review: 'They answered every buyer for me and told me honestly which offers were serious.' },
];

const CATEGORY_IMAGES: Record<string, string> = { residential: 'living-3', commercial: 'office-2', land: 'land-1', luxury: 'villa-1' };
const TYPE_TEXT: Record<string, string> = {
  apartment: 'Flats in shared buildings', house: 'Independent houses', villa: 'Large houses with their own grounds',
  land: 'Plots and open land', office: 'Office floors and suites', shop: 'Shops and showrooms',
};
const EXTRA_AMENITIES = ['Gas Line', 'Wi-Fi', 'Garden'];

const SECTIONS: Record<string, Record<string, string>> = {
  hero: { title: 'Find your next home in Bangladesh', subtitle: 'Flats, houses, land and offices to buy, rent or lease.', buttonText: 'Browse all properties', buttonUrl: '/properties' },
  'featured-properties': { title: 'Featured properties' },
  categories: { title: 'Browse by category' },
  locations: { title: 'Popular locations' },
  'why-us': { title: 'What you can expect', description: 'Clear details before you travel, and one person to call afterwards.' },
  'latest-properties': { title: 'Latest properties' },
  statistics: { title: 'On the site today' },
  testimonials: { title: 'What clients say' },
  faq: { title: 'Common questions' },
  cta: { title: 'Tell us what you are looking for', subtitle: 'Send your area and budget. We call you when something fits.', buttonText: 'Contact us', buttonUrl: '/contact' },
};

/** [value left by the seed, sample value]. Anything else was written by an admin and stays. */
const SETTINGS: Record<string, [string | null, string]> = {
  siteName: ['Real Estate', 'Real State'],
  address: ['Dhaka, Bangladesh', 'House 12, Road 5, Banani, Dhaka 1213'],
  logoUrl: [null, '/demo/logo.png'],
  faviconUrl: [null, '/demo/logo.png'],
};
const SEO: Record<string, Record<string, string>> = {
  home: { keywords: 'flat for sale Dhaka, house rent Bangladesh, land for sale', ogImage: '/demo/house-2.webp' },
  properties: { keywords: 'property for sale, flat rent, office lease', ogImage: '/demo/living-1.webp' },
};
const SOCIAL: Record<string, string> = {
  facebook: 'https://www.facebook.com/', youtube: 'https://www.youtube.com/', instagram: 'https://www.instagram.com/', linkedin: 'https://www.linkedin.com/',
};
const UNSET_SOCIAL = 'https://example.com';
const MEDIA = ['living-1', 'living-5', 'house-2', 'villa-1', 'office-2', 'shop-1', 'land-1', 'tower-3'];

// Phone numbers use the unassigned 010 prefix, so a test call reaches nobody.
const DEMO_EMAIL = '.demo@example.com';
type LeadRow = [name: string, status: Prisma.LeadCreateManyInput['status'], listing: number | null, message: string];
const LEADS: LeadRow[] = [
  ['Rakib Hasan', 'NEW', 1, 'Is the price open to discussion if I pay in full?'],
  ['Sadia Islam', 'NEW', 2, 'We are a family of four. Can we move in from the first of next month?'],
  ['Mahmud Chowdhury', 'NEW', null, 'Looking for a 3-bedroom flat in Mirpur, budget 80 lakh.'],
  ['Tasnim Rahman', 'CONTACTED', 5, 'Please send the floor plan of the duplex.'],
  ['Imran Kabir', 'INTERESTED', 3, 'We need space for 40 people. Is a five-year lease possible?'],
  ['Shirin Sultana', 'FOLLOW_UP', 7, 'Can I get a bank loan for this flat?'],
  ['Arif Hossain', 'CLOSED', 10, 'Thank you, we have signed the agreement.'],
  ['Lamia Haque', 'CANCELLED', 9, 'I have decided to wait until next year.'],
];
type VisitRow = [name: string, status: Prisma.VisitRequestCreateManyInput['status'], listing: number, inDays: number, time: string];
const VISITS: VisitRow[] = [
  ['Nayeem Uddin', 'PENDING', 1, 2, 'Morning'],
  ['Rumana Parvin', 'PENDING', 8, 3, 'Afternoon'],
  ['Kamrul Islam', 'CONFIRMED', 5, 1, 'Afternoon'],
  ['Jannat Ara', 'CONFIRMED', 11, 4, 'Morning'],
  ['Sabbir Alam', 'COMPLETED', 2, -3, 'Evening'],
  ['Mitu Das', 'CANCELLED', 4, -5, 'Morning'],
];
const emailOf = (name: string) => `${toSlug(name)}${DEMO_EMAIL}`;
const phoneOf = (i: number) => `01000-${String(i + 1).padStart(6, '0')}`;
/** A hosted database can be far away, so independent writes share a few connections instead of queueing. */
async function inParallel<T, R>(items: T[], work: (item: T, i: number) => Promise<R>, lanes = 6): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += lanes) out.push(...(await Promise.all(items.slice(i, i + lanes).map((item, n) => work(item, i + n)))));
  return out;
}
/** Every [row key, field, value] of a two-level table of texts. */
const cells = (table: Record<string, Record<string, string>>) => Object.entries(table).flatMap(([key, texts]) => Object.entries(texts).map(([field, text]) => [key, field, text] as const));
const demoId = (n: number) => `DEMO-${String(n).padStart(6, '0')}`;

async function remove() {
  const { count } = await prisma.property.deleteMany({ where: { propertyId: { startsWith: 'DEMO-' } } });
  await Promise.all([
    prisma.lead.deleteMany({ where: { email: { endsWith: DEMO_EMAIL } } }),
    prisma.visitRequest.deleteMany({ where: { email: { endsWith: DEMO_EMAIL } } }),
    prisma.fAQ.deleteMany({ where: { question: { in: FAQS.map(([q]) => q) } } }),
    prisma.testimonial.deleteMany({ where: { review: { in: TESTIMONIALS.map((t) => t.review) } } }),
    prisma.media.deleteMany({ where: { url: { startsWith: '/demo/' } } }),
    prisma.category.updateMany({ where: { imageUrl: { startsWith: '/demo/' } }, data: { imageUrl: null } }),
    prisma.amenity.deleteMany({ where: { slug: { in: EXTRA_AMENITIES.map(toSlug) }, properties: { none: {} } } }),
    ...Object.entries(TYPE_TEXT).map(([slug, description]) => prisma.propertyType.updateMany({ where: { slug, description }, data: { description: null } })),
    ...Object.entries(SOCIAL).map(([platform, url]) => prisma.socialLink.updateMany({ where: { platform, url }, data: { url: UNSET_SOCIAL, isActive: false } })),
  ]);
  await inParallel(cells(SECTIONS), ([sectionKey, field, text]) => prisma.homepageSection.updateMany({ where: { sectionKey, [field]: text }, data: { [field]: null } }));
  await inParallel(cells(SEO), ([pageKey, field, text]) => prisma.seoSetting.updateMany({ where: { pageKey, [field]: text }, data: { [field]: null } }));
  await inParallel(Object.entries(SETTINGS), ([field, [before, sample]]) => prisma.websiteSetting.updateMany({ where: { [field]: sample }, data: { [field]: before } }));
  console.log(`Removed ${count} demo listings and the sample content around them`);
}

async function addListings() {
  const areaIds = new Map<string, string>();
  for (const [districtName, upazilaName, areas] of AREAS) {
    const district = await prisma.district.findFirst({ where: { slug: toSlug(districtName) } });
    if (!district) throw new Error(`District "${districtName}" is missing. Run "npm run prisma:seed" first.`);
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
  for (const name of EXTRA_AMENITIES) {
    await prisma.amenity.upsert({ where: { slug: toSlug(name) }, update: {}, create: { name, slug: toSlug(name) } });
  }

  const bySlug = (rows: Array<{ id: string; slug: string }>) => new Map(rows.map((r) => [r.slug, r.id]));
  const categories = bySlug(await prisma.category.findMany());
  const types = bySlug(await prisma.propertyType.findMany());
  const amenityIds = bySlug(await prisma.amenity.findMany());
  const need = (map: Map<string, string>, slug: string) => {
    const id = map.get(slug);
    if (!id) throw new Error(`"${slug}" is missing. Run "npm run prisma:seed" first.`);
    return id;
  };

  return inParallel(LISTINGS, async ({ category, type, area, amenities, photos, ...data }, i) => {
    const images = photos.map((name, n) => ({ url: photo(name), altText: ALT[name.replace(/-\d+$/, '')], sortOrder: n, isPrimary: n === 0 }));
    const hidden = data.status === 'DRAFT';
    const row = await prisma.property.upsert({
      where: { propertyId: demoId(i + 1) },
      update: {},
      create: {
        status: 'PUBLISHED',
        ...data,
        propertyId: demoId(i + 1),
        slug: toSlug(data.title),
        publishedAt: hidden ? undefined : new Date(),
        // Spread creation times so "newest" has a stable order.
        createdAt: new Date(Date.now() - i * HOUR),
        categoryId: need(categories, category),
        propertyTypeId: need(types, type),
        areaId: need(areaIds, area),
        images: { create: images },
        amenities: { create: amenities.map((slug) => ({ amenityId: need(amenityIds, slug) })) },
      } as Prisma.PropertyUncheckedCreateInput,
      include: { _count: { select: { images: true } } },
    });
    // Listings added by an earlier version of this file had no photos.
    if (!row._count.images) await prisma.propertyImage.createMany({ data: images.map((img) => ({ ...img, propertyId: row.id })) });
    return row.id;
  });
}

async function addActivity(ids: string[]) {
  const ago = (days: number) => new Date(Date.now() - days * DAY);
  if (!(await prisma.lead.count({ where: { email: { endsWith: DEMO_EMAIL } } }))) {
    await prisma.lead.createMany({
      data: LEADS.map(([name, status, listing, message], i) => ({
        name, status, message, email: emailOf(name), phone: phoneOf(i), source: 'website', createdAt: ago(i * 0.7), propertyId: listing ? ids[listing - 1] : null,
      })),
    });
  }
  if (!(await prisma.visitRequest.count({ where: { email: { endsWith: DEMO_EMAIL } } }))) {
    await prisma.visitRequest.createMany({
      data: VISITS.map(([name, status, listing, inDays, preferredTime], i) => ({
        name, status, preferredTime, email: emailOf(name), phone: phoneOf(LEADS.length + i), createdAt: ago(i * 0.8 + 0.2), preferredDate: ago(-inDays), propertyId: ids[listing - 1],
      })),
    });
  }
  if (!(await prisma.propertyView.count({ where: { ipHash: { startsWith: 'demo-' } } }))) {
    const seen = LISTINGS.flatMap((l, i) =>
      ['DRAFT', 'ARCHIVED'].includes(String(l.status)) ? [] : Array.from({ length: Math.max(3, 42 - i * 3) }, (_, n) => ({ propertyId: ids[i], ipHash: `demo-${i}-${n}`, createdAt: ago((n * 7) % 28) }))
    );
    await prisma.propertyView.createMany({ data: seen });
  }
}

async function addContent() {
  await inParallel(FAQS, async ([question, answer], sortOrder) => {
    if (!(await prisma.fAQ.count({ where: { question } }))) await prisma.fAQ.create({ data: { question, answer, sortOrder } });
  });
  await inParallel(TESTIMONIALS, async (t, sortOrder) => {
    if (!(await prisma.testimonial.count({ where: { review: t.review } }))) await prisma.testimonial.create({ data: { ...t, sortOrder } });
  });
  if (!(await prisma.media.count({ where: { url: { startsWith: '/demo/' } } }))) {
    await prisma.media.createMany({ data: MEDIA.map((name) => ({ name: `${name}.webp`, url: photo(name), type: 'IMAGE' as const, mimeType: 'image/webp' })) });
  }
  await inParallel(Object.entries(CATEGORY_IMAGES), ([slug, name]) => prisma.category.updateMany({ where: { slug, imageUrl: null }, data: { imageUrl: photo(name) } }));
  await inParallel(Object.entries(TYPE_TEXT), ([slug, description]) => prisma.propertyType.updateMany({ where: { slug, description: null }, data: { description } }));
  await inParallel(cells(SECTIONS), ([sectionKey, field, text]) => prisma.homepageSection.updateMany({ where: { sectionKey, [field]: null }, data: { [field]: text } }));
  await inParallel(cells(SEO), ([pageKey, field, text]) => prisma.seoSetting.updateMany({ where: { pageKey, [field]: null }, data: { [field]: text } }));
  await inParallel(Object.entries(SETTINGS), ([field, [before, sample]]) => prisma.websiteSetting.updateMany({ where: { [field]: before }, data: { [field]: sample } }));
  await inParallel(Object.entries(SOCIAL), ([platform, url]) => prisma.socialLink.updateMany({ where: { platform, url: UNSET_SOCIAL }, data: { url, isActive: true } }));
}

async function main() {
  if (process.argv.includes('--remove')) return remove();
  await addContent();
  const ids = await addListings();
  await addActivity(ids);
  console.log(`Demo data ready: ${LISTINGS.length} listings with photos, inquiries, visits, reviews, questions and page texts`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
