import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';
import { toSlug } from '../src/utils/slug';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@example.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME ?? 'Administrator';
  if (!adminPassword || adminPassword.length < 8) {
    throw new Error('Set ADMIN_PASSWORD (at least 8 characters) before seeding');
  }

  // Re-seeding keeps an existing password. Set ADMIN_RESET_PASSWORD=true to overwrite it.
  const existingAdmin = await prisma.admin.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin || process.env.ADMIN_RESET_PASSWORD === 'true') {
    const passwordHash = await hashPassword(adminPassword);
    await prisma.admin.upsert({
      where: { email: adminEmail },
      update: { passwordHash, role: 'SUPER_ADMIN', isActive: true },
      create: { name: adminName, email: adminEmail, passwordHash, role: 'SUPER_ADMIN' },
    });
    console.log(`${existingAdmin ? 'Password reset for' : 'Created'} admin: ${adminEmail}`);
  }

  // Categories
  const categories = [
    { name: 'Residential', description: 'Homes, apartments and residential spaces' },
    { name: 'Commercial', description: 'Offices, shops and commercial spaces' },
    { name: 'Land', description: 'Plots and land for sale' },
    { name: 'Luxury', description: 'Premium luxury properties' },
  ];
  for (let i = 0; i < categories.length; i++) {
    const c = categories[i];
    await prisma.category.upsert({
      where: { slug: toSlug(c.name) },
      update: {},
      create: { name: c.name, slug: toSlug(c.name), description: c.description, sortOrder: i },
    });
  }

  // Property types
  const types = ['Apartment', 'House', 'Villa', 'Land', 'Office', 'Shop'];
  for (const t of types) {
    await prisma.propertyType.upsert({
      where: { slug: toSlug(t) },
      update: {},
      create: { name: t, slug: toSlug(t) },
    });
  }

  // Amenities
  const amenities = ['Parking', 'Lift', 'Security', 'CCTV', 'Generator', 'Swimming Pool', 'Gym'];
  for (const a of amenities) {
    await prisma.amenity.upsert({
      where: { slug: toSlug(a) },
      update: {},
      create: { name: a, slug: toSlug(a) },
    });
  }

  // Bangladesh: 8 divisions + sample districts
  const divisions: Record<string, string[]> = {
    Dhaka: ['Dhaka', 'Gazipur', 'Narayanganj', 'Tangail'],
    Chattogram: ['Chattogram', "Cox's Bazar", 'Cumilla'],
    Rajshahi: ['Rajshahi', 'Bogra', 'Pabna'],
    Khulna: ['Khulna', 'Jessore', 'Kushtia'],
    Barishal: ['Barishal', 'Patuakhali'],
    Sylhet: ['Sylhet', 'Moulvibazar'],
    Rangpur: ['Rangpur', 'Dinajpur'],
    Mymensingh: ['Mymensingh', 'Netrokona'],
  };

  for (const [divName, districtNames] of Object.entries(divisions)) {
    const divSlug = toSlug(divName);
    const division = await prisma.division.upsert({
      where: { slug: divSlug },
      update: { name: divName },
      create: { name: divName, slug: divSlug },
    });
    for (const dName of districtNames) {
      const dSlug = toSlug(dName);
      await prisma.district.upsert({
        where: { divisionId_slug: { divisionId: division.id, slug: dSlug } },
        update: { name: dName },
        create: { name: dName, slug: dSlug, divisionId: division.id },
      });
    }
  }

  // Homepage sections
  const sections = [
    { sectionKey: 'hero', title: 'Find Your Dream Property', subtitle: 'Trusted real estate in Bangladesh', sortOrder: 1 },
    { sectionKey: 'featured-properties', title: 'Featured Properties', sortOrder: 2 },
    { sectionKey: 'categories', title: 'Browse by Category', sortOrder: 3 },
    { sectionKey: 'locations', title: 'Popular Locations', sortOrder: 4 },
    { sectionKey: 'why-us', title: 'Why Choose Us', sortOrder: 5 },
    { sectionKey: 'latest-properties', title: 'Latest Properties', sortOrder: 6 },
    { sectionKey: 'statistics', title: 'Our Achievements', sortOrder: 7 },
    { sectionKey: 'testimonials', title: 'What Clients Say', sortOrder: 8 },
    { sectionKey: 'faq', title: 'Frequently Asked Questions', sortOrder: 9 },
    { sectionKey: 'cta', title: 'Ready to Find Your Property?', buttonText: 'Contact Us', buttonUrl: '/contact', sortOrder: 10 },
  ];
  for (const s of sections) {
    await prisma.homepageSection.upsert({
      where: { sectionKey: s.sectionKey },
      update: {},
      create: s,
    });
  }

  // Website settings (singleton-ish: keep first row)
  const existingSettings = await prisma.websiteSetting.findFirst();
  if (!existingSettings) {
    await prisma.websiteSetting.create({
      data: {
        siteName: 'Real Estate',
        siteTitle: 'Real Estate — Find Your Dream Property',
        siteDescription: 'Browse verified properties across Bangladesh.',
        phone: '8801000000000',
        whatsappNumber: process.env.WHATSAPP_NUMBER ?? '8801000000000',
        email: 'info@example.com',
        address: 'Dhaka, Bangladesh',
        openingHours: 'Sat–Thu, 9am–8pm',
      },
    });
  }

  // SEO defaults
  const seo: Record<string, { metaTitle: string; metaDescription: string }> = {
    home: {
      metaTitle: 'Flats, houses, land and offices across Bangladesh',
      metaDescription: 'Search flats, houses, land and commercial space to buy, rent or lease across Bangladesh, then book a visit.',
    },
    properties: {
      metaTitle: 'Properties for sale and rent',
      metaDescription: 'Filter listings by price, size, bedrooms and location to find a property that fits.',
    },
    about: { metaTitle: 'About us', metaDescription: 'Who we are and how we help you buy, rent and lease property.' },
    contact: { metaTitle: 'Contact', metaDescription: 'Call, message or write to us about a property.' },
    faq: { metaTitle: 'Common questions', metaDescription: 'Answers about listings, visits and prices.' },
  };
  for (const [pageKey, copy] of Object.entries(seo)) {
    await prisma.seoSetting.upsert({ where: { pageKey }, update: {}, create: { pageKey, ...copy } });
    // Earlier versions seeded placeholder text. Replace it only where nobody has edited it.
    await prisma.seoSetting.updateMany({
      where: { pageKey, metaTitle: `Real Estate — ${pageKey}`, metaDescription: `Best real estate ${pageKey} page.` },
      data: copy,
    });
  }

  // Social links stay hidden until an admin enters the real address.
  for (const platform of ['facebook', 'youtube', 'instagram', 'linkedin']) {
    await prisma.socialLink.upsert({
      where: { platform },
      update: {},
      create: { platform, url: 'https://example.com', isActive: false },
    });
  }
  await prisma.socialLink.updateMany({ where: { url: 'https://example.com' }, data: { isActive: false } });

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
