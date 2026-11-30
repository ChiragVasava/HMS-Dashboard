import { test, expect, Page } from '@playwright/test';

const password = 'HMS360-Demo-Password!';
const dataRoutes = ['dashboard/summary', 'dashboard/patient-stats', 'dashboard/gender-split', 'dashboard/top-departments', 'appointments', 'doctors', 'appointments/requests', 'patients/reports', 'patients/records'];
async function login(page: Page, hospital: 'a' | 'b') {
  await page.getByLabel('Email address').fill(`admin.${hospital}@hms360.local`);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: `Welcome, HMS-${hospital.toUpperCase()} Administrator` })).toBeVisible();
  await expect(page.locator('#latest-appointments tbody')).toContainText(`HMS-${hospital.toUpperCase()}`);
  await expect(page.locator('.animate-pulse')).toHaveCount(0);
}
async function preset(page: Page, days: number) {
  await page.getByRole('button', { name: 'Select date range' }).click();
  await page.getByRole('button', { name: `Last ${days}D`, exact: true }).click();
  await expect(page.locator('.animate-pulse')).toHaveCount(0);
}
async function custom(page: Page, from: string, to: string) {
  await page.getByRole('button', { name: 'Select date range' }).click();
  await page.getByLabel('From', { exact: true }).fill(from);
  await page.getByLabel('To', { exact: true }).fill(to);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.locator('.animate-pulse')).toHaveCount(0);
}

test('real-data desktop workflow, filtering, tenant switching and screenshots', async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const observed = new Set<string>();
  const ranges = new Map<string, Set<string>>();
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().includes('401')) consoleErrors.push(message.text()); });
  page.on('response', response => {
    if (!response.url().startsWith('http://localhost:3001/api/v1/') || response.status() !== 200) return;
    const url = new URL(response.url());
    const route = url.pathname.replace('/api/v1/', '');
    observed.add(route);
    const range = url.searchParams.get('from') + '/' + url.searchParams.get('to');
    if (!ranges.has(range)) ranges.set(range, new Set());
    ranges.get(range)!.add(route);
  });
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText(/Mock mode active/)).toHaveCount(0);
  await page.getByLabel('Email address').fill('admin.a@hms360.local');
  await page.getByLabel('Password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByText('Invalid credentials', { exact: true })).toBeVisible();
  await login(page, 'a');
  for (const route of dataRoutes) expect(observed.has(route), route).toBe(true);
  await preset(page, 30);
  await preset(page, 60);
  await expect(page.locator('#latest-appointments')).toContainText('of 300');
  await page.getByLabel('Filter appointments by status').selectOption('Completed');
  await expect(page.locator('#latest-appointments tbody tr')).toHaveCount(5);
  await expect(page.locator('#latest-appointments tbody')).not.toContainText('Pending');
  const firstPage = await page.locator('#latest-appointments tbody').innerText();
  await page.getByRole('button', { name: 'Page 2', exact: true }).click();
  await expect(page.locator('#latest-appointments')).toContainText('Showing 6–10');
  expect(await page.locator('#latest-appointments tbody').innerText()).not.toBe(firstPage);
  await preset(page, 7);
  await expect(page.locator('#latest-appointments')).toContainText('Showing 1–5');
  const today = new Date().toISOString().slice(0, 10);
  await custom(page, today, today);
  await expect(page.locator('#latest-appointments tbody')).toContainText('HMS-A');
  await custom(page, '2000-01-01', '2000-01-03');
  await expect(page.getByText('No appointments match the selected filters.')).toBeVisible();
  await expect(page.getByText('No pending appointment requests.')).toBeVisible();
  await expect(page.getByText('No patient reports available.')).toBeVisible();
  await page.screenshot({ path: '../docs/verification/empty-range.png', fullPage: true });
  await preset(page, 30);
  const sidebarToggle = page.locator('aside button[aria-expanded]');
  if (await sidebarToggle.getAttribute('aria-expanded') === 'false') await sidebarToggle.click();
  await expect(page.locator('aside')).toHaveCSS('width', '240px');
  await sidebarToggle.click();
  await expect(page.locator('aside')).toHaveCSS('width', '64px');
  await sidebarToggle.click();
  await expect(page.locator('aside')).toHaveCSS('width', '240px');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: '../docs/verification/hospital-a-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Admin account menu' }).click();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => sessionStorage.getItem('hms_token'))).toBeNull();
  await login(page, 'b');
  await expect(page.locator('main')).not.toContainText('HMS-A');
  await expect(page.locator('main')).toContainText('HMS-B');
  await page.screenshot({ path: '../docs/verification/hospital-b-desktop.png', fullPage: true });
  const fullRanges = [...ranges.values()].filter(routes => dataRoutes.every(route => routes.has(route))).length;
  expect(fullRanges).toBeGreaterThanOrEqual(4);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  console.log(`All nine real-data routes observed across ${fullRanges} complete date ranges; Hospital A/B switch and empty state verified.`);
});

test('invalid session redirects and real API error/retry states', async ({ page }) => {
  await page.goto('/login');
  await login(page, 'a');
  await page.route('**/api/v1/doctors?**', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ message: 'Verification outage' }) }));
  await page.reload();
  await expect(page.getByText('Verification outage', { exact: true })).toBeVisible();
  await page.unroute('**/api/v1/doctors?**');
  await page.getByRole('button', { name: /Retry/ }).click();
  await expect(page.getByText('Verification outage', { exact: true })).toHaveCount(0);
  await expect(page.locator('.animate-pulse')).toHaveCount(0);
  await page.evaluate(() => sessionStorage.setItem('hms_token', 'invalid-expired-session'));
  await page.reload();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('body')).not.toContainText('HMS-A Demo');
});

test('real requests show a loading state before the response arrives', async ({ page }) => {
  await page.goto('/login');
  await login(page, 'a');
  let release!: () => void;
  const responseGate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/v1/dashboard/summary?**', async route => {
    await responseGate;
    await route.continue();
  });
  await page.reload();
  try {
    await expect(page.locator('.animate-pulse').first()).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator('.animate-pulse')).toHaveCount(0);
  await expect(page.getByText('All Patients', { exact: true }).first()).toBeVisible();
});

test('mobile layout preserves usable data and screenshot', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  await login(page, 'b');
  await expect(page.locator('aside')).toHaveCSS('width', '64px');
  await expect(page.getByRole('button', { name: 'Select date range' })).toBeVisible();
  // Recharts starts off-screen animation when the chart enters the viewport.
  await page.locator('.recharts-pie').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('.recharts-pie-sector').count()).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 2) console.log(await page.evaluate(() => [...document.querySelectorAll('body *')].filter(element => element.getBoundingClientRect().right > innerWidth + 2).map(element => ({ tag: element.tagName, className: element.className, text: element.textContent?.slice(0, 65), right: element.getBoundingClientRect().right })).slice(0, 40)));
  expect(overflow).toBeLessThanOrEqual(2);
  await page.screenshot({ path: '../docs/verification/hospital-b-mobile.png', fullPage: true });
});
