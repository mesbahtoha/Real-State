import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const PAGES = ['/', '/properties', '/categories', '/categories/residential', '/locations', '/locations/dhaka', '/about', '/contact', '/faq'];

for (const path of PAGES) {
  test(`${path} renders, fits the screen and is accessible`, async ({ page }) => {
    // The 3D scene shares one processor with the other workers when there is no graphics card.
    if (path === '/') test.slow();
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

for (const path of ['/bn', '/bn/properties', '/bn/categories/land', '/bn/locations', '/bn/contact', '/bn/faq']) {
  test(`${path} is in Bangla, dark, fits the screen and is accessible`, async ({ page }) => {
    if (path === '/bn') test.slow();
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/[\u0980-\u09ff]/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test('the language can be changed, keeps the search and stays while browsing', async ({ page }) => {
  await page.goto('/properties?category=land');
  await page.getByRole('link', { name: 'বাংলা' }).click();
  await expect(page).toHaveURL(/\/bn\/properties\?category=land$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('প্রপার্টি');
  await page.getByRole('contentinfo').getByRole('link', { name: 'হোম' }).click();
  await expect(page).toHaveURL(/\/bn$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('বাংলাদেশে খুঁজে নিন আপনার নতুন ঠিকানা');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/3100\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('dark mode can be switched and is remembered', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/properties');
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
});

test('the menu bar leads home and marks the current page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'covered by the menu test');
  await page.goto('/about');
  const menu = page.getByRole('navigation', { name: 'Main' });
  await expect(menu.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  await expect(menu.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current', 'page');
  await menu.getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(/3100\/$/);
  await expect(menu.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
});

test('addresses browsers ask for by themselves are answered cheaply', async ({ request }) => {
  expect((await request.get('/.well-known/appspecific/com.chrome.devtools.json')).status()).toBe(204);
  expect((await request.get('/favicon.ico')).headers()['content-type']).toContain('image/svg');
  expect((await request.get('/missing.png')).status()).toBe(404);
  const en = await request.get('/en/about', { maxRedirects: 0 });
  expect([en.status(), en.headers().location]).toEqual([308, expect.stringMatching(/\/about$/)]);
  expect(await (await request.get('/sitemap.xml')).text()).toContain('hreflang="bn"');
});

test('the 3D neighbourhood loads and its labels open categories', async ({ page }) => {
  // The only test that watches the movement; the rest ask for reduced motion.
  test.slow();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('[data-scene="ready"]')).toBeVisible({ timeout: 45_000 });
  const label = page.getByRole('navigation', { name: 'Browse by category' }).getByRole('link', { name: /Luxury/ });
  await label.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/categories\/luxury$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Luxury properties');
});

test('the homepage search carries its choices to the results', async ({ page }) => {
  await page.goto('/');
  const form = page.getByRole('search', { name: 'Find a property' });
  await form.getByText('Rent', { exact: true }).click();
  await form.getByLabel('Area or district').fill('Dhaka');
  await form.getByLabel('Price up to').selectOption('100000');
  await form.getByRole('button', { name: 'Search properties' }).click();
  await expect(page).toHaveURL(/purpose=RENT/);
  await expect(page).toHaveURL(/maxPrice=100000/);
  await expect(page.getByRole('link', { name: 'Family flat near Dhanmondi 27' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'South-facing flat beside Gulshan Lake' })).toHaveCount(0);
});

test('filters can be added, removed and undone with Back', async ({ page, isMobile }) => {
  await page.goto('/properties');
  const total = await page.getByText(/^\d+ properties$/).innerText();
  if (isMobile) await page.getByRole('button', { name: 'Filters' }).click();
  const filters = isMobile ? page.getByRole('dialog') : page.getByRole('complementary', { name: 'Filters' });
  await filters.getByLabel('Category').selectOption('land');
  await expect(page).toHaveURL(/category=land/);
  await filters.getByLabel('Highest price').fill('1');
  await filters.getByLabel('Highest price').press('Enter');
  await expect(page).toHaveURL(/maxPrice=1/);
  if (isMobile) await filters.getByRole('button', { name: /^Show/ }).click();
  await expect(page.getByText('Nothing matches all of these filters')).toBeVisible();
  await page.getByRole('list', { name: 'Active filters' }).getByRole('button', { name: /Up to/ }).click();
  await expect(page).not.toHaveURL(/maxPrice/);
  await page.getByRole('button', { name: 'Clear all' }).click();
  await expect(page.getByText(total, { exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/category=land/);
});

test('a link with invalid filters still shows results', async ({ page }) => {
  await page.goto('/properties?purpose=STEAL&minPrice=abc&bedrooms=-3&page=zero&sort=random');
  await expect(page.getByRole('article').first()).toBeVisible();
});

test('a visitor can read a listing and book a visit', async ({ page, isMobile }) => {
  await page.goto('/properties?search=Gulshan+Lake');
  await page.getByRole('link', { name: 'South-facing flat beside Gulshan Lake' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('South-facing flat beside Gulshan Lake');
  await expect(page).toHaveTitle(/^[^|]+\| [^|]+$/);
  await expect(page.getByText('7th floor of a 10-floor building, facing south')).toBeVisible();
  if (isMobile) await page.getByRole('link', { name: 'Book a visit' }).click();
  const form = page.getByRole('form', { name: 'Book a visit' });
  await form.getByRole('button', { name: 'Book a visit' }).click();
  await expect(form.getByText('Enter your name')).toBeVisible();
  await form.getByLabel('Your name').fill('E2E Visitor');
  await form.getByLabel('Phone').fill('01711-000000');
  await form.getByRole('button', { name: 'Book a visit' }).click();
  await expect(page.getByText('Visit requested')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
});

test('a visitor can send a message', async ({ page }) => {
  await page.goto('/contact');
  await page.getByLabel('Your name').fill('E2E Writer');
  await page.getByLabel('Phone').fill('01711-000000');
  await page.getByRole('textbox', { name: 'Message' }).fill('Looking for a plot in Purbachal');
  await page.getByRole('button', { name: 'Send inquiry' }).click();
  await expect(page.getByText('Inquiry sent')).toBeVisible();
});

test('the menu works on small screens', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Locations' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Locations');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('search engines get a sitemap, robots file and a working share image', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/properties/');
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /admin');
  expect((await request.get('/og.jpg')).headers()['content-type']).toBe('image/jpeg');
  expect((await request.get('/')).headers()['x-frame-options']).toBe('SAMEORIGIN');
});

test.describe('missing pages', () => {
  test.use({ allowedErrors: [/404/] });
  for (const path of ['/nope', '/properties/nope', '/categories/nope', '/locations/nope']) {
    test(`${path} answers 404 inside the site`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: 'Nothing at this address' })).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
    });
  }
});
