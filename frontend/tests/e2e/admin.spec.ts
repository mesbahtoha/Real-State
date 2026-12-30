import AxeBuilder from '@axe-core/playwright';
import type { Locator } from '@playwright/test';
import { expect, SESSION, test } from './fixtures';

const ROOT = '/admin/dashboard';
const unique = (name: string) => `${name} ${Date.now().toString(36)}`;

test.describe('without a session', () => {
  test.use({ allowedErrors: [/401/] });

  test('admin pages lead to the sign-in page', async ({ page }) => {
    await page.goto(`${ROOT}/leads`);
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('a wrong password is explained', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill('admin@example.com');
    await page.getByLabel('Password').fill('not-the-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert').filter({ hasText: /./ })).toContainText(/invalid/i);
  });
});

test.describe('signed in', () => {
  test.use({ storageState: SESSION });

  for (const path of [
    '', '/leads', '/visit-requests', '/properties', '/properties/new', '/categories', '/property-types', '/amenities', '/locations',
    '/homepage', '/testimonials', '/faqs', '/media', '/seo', '/settings', '/activity-logs',
  ]) {
    test(`${path || '/'} loads, fits a phone and is accessible`, async ({ page }) => {
      await page.goto(ROOT + path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await expect(page.getByText('Loading', { exact: true })).toHaveCount(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
      // Wide tables scroll inside their own box, never the whole page.
      await page.setViewportSize({ width: 375, height: 700 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test('a listing can be added, published, edited, cleared and deleted', async ({ page }) => {
    const title = unique('Test flat in Banani');
    await page.goto(`${ROOT}/properties/new`);
    await page.getByRole('button', { name: 'Add property' }).click();
    await expect(page.getByText('Choose a category')).toBeVisible();
    await expect(page.getByText('Choose a property type')).toBeVisible();

    await page.getByLabel('Title', { exact: false }).first().fill(title);
    await page.getByLabel('Category').selectOption({ label: 'Residential' });
    await page.getByLabel('Type', { exact: false }).first().selectOption({ label: 'Apartment' });
    await page.getByLabel('Price in taka').fill('8500000');
    await expect(page.getByText('Shown as ৳ 85 lakh')).toBeVisible();
    await page.getByLabel('Bedrooms').fill('3');
    await page.getByLabel('Floor', { exact: true }).fill('0');
    await page.getByLabel('Floors in building').fill('6');
    await page.getByLabel('Faces').fill('East');
    await page.getByLabel('Division').selectOption({ label: 'Dhaka' });
    await page.getByLabel('District').selectOption({ label: 'Dhaka' });
    await page.getByLabel('Upazila').selectOption({ index: 1 });
    await page.getByLabel('Area', { exact: true }).selectOption({ index: 1 });
    await page.getByLabel('Status').selectOption('PUBLISHED');
    await page.getByRole('button', { name: 'Add property' }).click();
    await expect(page.getByText('Added property')).toBeVisible();

    await page.getByLabel('Search properties').fill(title);
    const row = page.getByRole('row', { name: new RegExp(title) });
    await expect(row).toBeVisible();
    const href = await row.getByRole('link', { name: `View ${title} on the site` }).getAttribute('href');
    const visitor = await page.context().newPage();
    await visitor.goto(href!);
    await expect(visitor.getByText('Ground floor of a 6-floor building, facing east')).toBeVisible();
    await visitor.close();

    // Editing starts from what was saved, and an emptied field stays empty.
    await row.getByRole('link', { name: title, exact: true }).click();
    await expect(page.getByLabel('Bedrooms')).toHaveValue('3');
    await expect(page.getByLabel('Area', { exact: true })).not.toHaveValue('');
    await expect(page.getByLabel('Category')).not.toHaveValue('');
    await page.getByLabel('Bedrooms').fill('');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Saved changes')).toBeVisible();
    await page.getByLabel('Search properties').fill(title);
    await page.getByRole('link', { name: title, exact: true }).click();
    await expect(page.getByLabel('Floors in building')).toHaveValue('6');
    await expect(page.getByLabel('Bedrooms')).toHaveValue('');

    await page.goto(`${ROOT}/properties`);
    await page.getByLabel('Search properties').fill(title);
    await page.getByRole('button', { name: `Delete ${title}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete property' }).click();
    await expect(page.getByText('No properties match.')).toBeVisible();
  });

  for (const { path, noun, field, more } of [
    { path: '/categories', noun: 'category', field: 'Name', more: {} },
    { path: '/property-types', noun: 'property type', field: 'Name', more: {} },
    { path: '/amenities', noun: 'amenity', field: 'Name', more: {} },
    { path: '/faqs', noun: 'question', field: 'Question', more: { Answer: 'Yes, on weekdays.' } },
    { path: '/testimonials', noun: 'testimonial', field: 'Name', more: { Review: 'Clear answers.', Rating: '5' } },
    { path: '/settings', noun: 'link', field: 'Platform', more: { Address: 'https://example.com/page' } },
  ] as Array<{ path: string; noun: string; field: string; more: Record<string, string> }>) {
    test(`a ${noun} can be added, renamed, hidden and deleted`, async ({ page }) => {
      const name = unique('Test');
      await page.goto(ROOT + path);
      await page.getByRole('button', { name: `Add ${noun}` }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByLabel(field).fill(name);
      for (const [label, value] of Object.entries(more)) await dialog.getByLabel(label).fill(value);
      await dialog.getByRole('button', { name: `Add ${noun}` }).click();
      await expect(page.getByText(`Added ${noun}`)).toBeVisible();

      await page.getByRole('button', { name: `Edit ${name}` }).click();
      await dialog.getByLabel(field).fill(`${name} B`);
      await dialog.getByRole('button', { name: 'Save changes' }).click();
      const toggle = page.getByRole('switch', { name: `Show ${name} B on the site` });
      await expect(toggle).toBeChecked();
      await toggle.click();
      await expect(toggle).not.toBeChecked();

      await page.getByRole('button', { name: `Delete ${name} B` }).click();
      await dialog.getByRole('button', { name: `Delete ${noun}` }).click();
      await expect(toggle).toHaveCount(0);
    });
  }

  test('locations can be added and removed at every level', async ({ page }) => {
    const name = unique('Test place');
    await page.goto(`${ROOT}/locations`);
    for (const [plural, noun, next] of [['Divisions', 'division', 'Dhaka'], ['Districts', 'district', 'Dhaka']] as const) {
      const column = page.getByRole('region', { name: plural });
      await column.getByLabel(`New ${noun}`).fill(`${name} ${noun}`);
      await column.getByRole('button', { name: 'Add' }).click();
      await column.getByRole('button', { name: `Delete ${name} ${noun}` }).click();
      await page.getByRole('dialog').getByRole('button', { name: `Delete ${noun}` }).click();
      await expect(column.getByText(`${name} ${noun}`)).toHaveCount(0);
      await column.getByRole('button', { name: next, exact: true }).click();
    }
    await expect(page.getByRole('region', { name: 'Upazilas' })).toContainText('in Dhaka');
  });

  test('a message from the site can be followed up', async ({ page, request }) => {
    const name = unique('Karim');
    const sent = await request.post('http://localhost:5100/api/v1/leads', { data: { name, phone: '01711000000', message: 'Is it free in May?' } });
    expect(sent.ok()).toBe(true);
    await page.goto(`${ROOT}/leads`);
    const row = page.getByRole('row', { name: new RegExp(name) });
    await expect(row).toContainText('Is it free in May?');
    await row.getByLabel(`Status for ${name}`).selectOption('CONTACTED');
    await expect(page.getByText(`${name} marked as contacted`)).toBeVisible();
    await row.getByRole('button', { name: /^Delete/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete inquiry' }).click();
    await expect(row).toHaveCount(0);
  });

  test('settings, homepage and search text can be saved', async ({ page }) => {
    await page.goto(`${ROOT}/settings`);
    const hours = page.getByLabel('Opening hours');
    const before = await hours.inputValue();
    await hours.fill('Every day, 10am–6pm');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Saved changes')).toBeVisible();
    await page.reload();
    await expect(hours).toHaveValue('Every day, 10am–6pm');
    await hours.fill(before);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Saved changes')).toBeVisible();

    await page.goto(`${ROOT}/homepage`);
    await page.getByRole('button', { name: 'Edit Closing invitation' }).click();
    await page.getByLabel('Button link').fill('javascript:alert(1)');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText(/Use a path like/)).toBeVisible();
    await page.getByLabel('Button link').fill('/contact');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.goto(`${ROOT}/seo`);
    await page.getByRole('button', { name: 'Save changes' }).first().click();
    await expect(page.getByText('Saved changes')).toBeVisible();
  });

  test('the admin area speaks Bangla', async ({ page }) => {
    await page.goto('/admin/dashboard/properties/new');
    await page.getByRole('button', { name: 'বাংলা' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('প্রপার্টি যোগ করুন');
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
    await page.getByRole('button', { name: 'প্রপার্টি যোগ করুন' }).click();
    await expect(page.getByText('শিরোনামে অন্তত ৩ অক্ষর দিন')).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });

  test('signing out ends the session', async ({ page }) => {
    await page.goto(ROOT);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(await page.context().cookies()).toEqual([]);
  });
});

test.describe('when the API is slow or down', () => {
  test.use({ storageState: SESSION, allowedErrors: [/503/] });
  const down = { status: 503, json: { success: false, message: 'The database is not answering right now. Try again in a moment.' } };

  test('a slow session check says so, and one failure is retried', async ({ page }) => {
    let asked = 0;
    await page.route('**/api/v1/auth/me', async (route) => {
      if (++asked > 1) return route.continue();
      await new Promise((done) => setTimeout(done, 6000));
      return route.fulfill(down);
    });
    await page.goto(ROOT);
    await expect(page.getByText(/taking longer than usual/)).toBeVisible({ timeout: 8000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible({ timeout: 10_000 });
    expect(asked).toBe(2);
  });

  test('a lasting failure is explained, without a loop, and can be retried', async ({ page }) => {
    let asked = 0;
    let up = false;
    await page.route('**/api/v1/auth/me', (route) => {
      asked++;
      return up ? route.continue() : route.fulfill(down);
    });
    await page.goto(ROOT);
    await expect(page.getByText(/database is not answering/)).toBeVisible();
    await page.waitForTimeout(3000);
    expect(asked).toBe(2);
    up = true;
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Overview' })).toBeVisible();
  });
});

test.describe('photos', () => {
  test.use({ storageState: SESSION });
  const PHOTO = ['public/demo/living-1.webp', 'public/demo/bed-2.webp', 'public/og.jpg'];
  const loaded = (image: Locator) => expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);

  test('can be chosen for a new listing, seen by visitors, added to and removed', async ({ page }) => {
    const title = unique('Test gallery flat');
    await page.goto(`${ROOT}/properties/new`);
    await page.getByLabel('Title').first().fill(title);
    await page.getByLabel('Category').selectOption({ label: 'Residential' });
    await page.getByLabel('Type').first().selectOption({ label: 'Apartment' });
    await page.getByLabel('Status').selectOption('PUBLISHED');
    await page.getByLabel('Add photos').setInputFiles(PHOTO);
    const chosen = page.getByRole('list', { name: 'Photos to upload' });
    await expect(chosen.getByRole('listitem')).toHaveCount(3);
    await loaded(chosen.getByRole('img').first());
    await chosen.getByRole('button', { name: 'Remove photo 3' }).click();
    await chosen.getByRole('button', { name: 'Use photo 2 as cover' }).click();
    await expect(chosen.getByRole('listitem').first()).toContainText('Cover');
    await expect(chosen.getByRole('img').first()).toHaveAttribute('alt', /bed-2/);
    await page.getByRole('button', { name: 'Add property' }).click();
    await expect(page.getByText('Added property')).toBeVisible();

    await page.getByLabel('Search properties').fill(title);
    const row = page.getByRole('row', { name: new RegExp(title) });
    const href = await row.getByRole('link', { name: `View ${title} on the site` }).getAttribute('href');
    const visitor = await page.context().newPage();
    await visitor.goto(href!);
    await loaded(visitor.getByRole('img', { name: `${title}, photo 1 of 2` }));

    await row.getByRole('link', { name: title, exact: true }).click();
    await page.getByLabel('Add photos').setInputFiles(PHOTO[2]);
    await expect(page.getByText('Added 1 photo')).toBeVisible();
    await loaded(page.getByRole('img', { name: 'Photo 3' }));
    // The kept copy of the public page is dropped as soon as the admin changes something.
    await visitor.reload();
    await expect(visitor.getByRole('img', { name: `${title}, photo 1 of 3` })).toBeVisible();
    await visitor.close();

    await page.goto(`${ROOT}/properties`);
    await page.getByLabel('Search properties').fill(title);
    await page.getByRole('button', { name: `Delete ${title}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete property' }).click();
    await expect(page.getByText('No properties match.')).toBeVisible();
  });

  test('can be uploaded on a form or picked from Media', async ({ page }) => {
    const name = unique('Test');
    await page.goto(`${ROOT}/categories`);
    await page.getByRole('button', { name: 'Add category' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Name').fill(name);
    await dialog.getByLabel('Upload photo').setInputFiles(PHOTO[0]);
    await loaded(dialog.getByRole('img', { name: 'Current photo' }));
    await dialog.getByRole('button', { name: 'Remove photo' }).click();
    await dialog.getByRole('button', { name: 'Choose from Media' }).click();
    await dialog.getByRole('button', { name: /^Use .*living-1/ }).first().click();
    await loaded(dialog.getByRole('img', { name: 'Current photo' }));
    await dialog.getByRole('button', { name: 'Add category' }).click();
    await expect(page.getByText('Added category')).toBeVisible();

    const visitor = await page.context().newPage();
    await visitor.goto('/categories');
    await loaded(visitor.getByRole('link', { name: new RegExp(name) }).locator('img'));
    await visitor.close();
    await page.getByRole('button', { name: `Delete ${name}` }).click();
    await dialog.getByRole('button', { name: 'Delete category' }).click();
    await expect(page.getByRole('button', { name: `Delete ${name}` })).toHaveCount(0);
  });
});

test('only a signed-in admin can refresh the site', async ({ request }) => {
  expect((await request.post('/api/revalidate')).status()).toBe(401);
});

test.describe('photo uploads', () => {
  test.use({ allowedErrors: [/503/], storageState: SESSION });
  test('a failed upload keeps the listing and says so', async ({ page }) => {
    const title = unique('Test photo flat');
    await page.route('**/admin/properties/*/images', (route) => route.fulfill({ status: 503, json: { success: false, message: 'Image storage is down' } }));
    await page.goto(`${ROOT}/properties/new`);
    await page.getByLabel('Title').first().fill(title);
    // By name: the first in the list may belong to a test running next to this one.
    await page.getByLabel('Category').selectOption({ label: 'Residential' });
    await page.getByLabel('Type').first().selectOption({ label: 'Apartment' });
    await page.getByLabel('Add photos').setInputFiles('public/og.jpg');
    await page.getByRole('button', { name: 'Add property' }).click();
    await expect(page.getByText(/Saved the property, but 1 photo did not upload/)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await page.goto(`${ROOT}/properties`);
    await page.getByLabel('Search properties').fill(title);
    await page.getByRole('button', { name: `Delete ${title}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete property' }).click();
    await expect(page.getByText('No properties match.')).toBeVisible();
  });
});
