/* Run against local API/web servers. Creates isolated test accounts and removes only those accounts afterward.
 * Optional UI checks: set NUTRITION_PLAYWRIGHT_PATH to a Playwright package directory.
 */
require('dotenv').config({ quiet: true });
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const fs = require('node:fs');
const path = require('node:path');
const prisma = new PrismaClient();
const base = 'http://localhost:3001/api';
const date = '2026-11-07';
const users = [];
const households = [];
const password = `Qa!${randomUUID()}`;
let browser;

async function request(endpoint, token, method = 'GET', body, expected = 200) {
  const response = await fetch(`${base}${endpoint}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  assert.equal(response.status, expected, `${method} ${endpoint}: ${JSON.stringify(data)}`);
  return data;
}

async function account(label) {
  const user = await prisma.user.create({ data: { email: `nutrition-qa-${randomUUID()}@example.invalid`, name: label, passwordHash: await bcrypt.hash(password, 10), settings: { create: {} } } });
  users.push(user.id);
  const household = await prisma.household.create({ data: { name: 'Nutrition QA temporary household', members: { create: { userId: user.id, role: 'OWNER' } } } });
  households.push(household.id);
  const login = await request('/auth/login', null, 'POST', { email: user.email, password });
  return { ...user, token: login.accessToken };
}

async function main() {
  const owner = await account('Nutrition QA');
  const other = await account('Other nutrition QA');
  await request(`/nutrition?date=${date}`, null, 'GET', undefined, 401);
  const target = { effectiveDate: date, calories: 2200, protein: 150, carbs: 250, fat: 65, waterMl: 2500, source: 'QA fixture, not medical advice' };
  await request('/nutrition/targets', owner.token, 'POST', target, 201);
  await request('/nutrition/targets', owner.token, 'POST', { ...target, effectiveDate: '2026-11-08', calories: 2400 }, 201);
  const meal = { date, time: '12:30', slot: 'lunch', name: 'QA rice bowl', notes: 'Temporary test record', followedPlan: true, items: [{ name: 'Cooked rice', grams: 100, calories: 130, protein: 2.7, carbs: 28, fat: 0.3, source: 'estimate' }] };
  const saved = await request('/nutrition/meals', owner.token, 'POST', meal, 201);
  const checkin = { waterMl: 0, complete: true, sleepStart: '2026-11-06T23:30', sleepEnd: '2026-11-07T07:30', workStart: '09:00', workEnd: '17:00', dayOff: false, workout: 'Strength', workoutMinutes: 60, weightKg: 78.5, energy: 4, notes: '' };
  await request(`/nutrition/days/${date}`, owner.token, 'PUT', checkin);
  await Promise.all(Array.from({ length: 8 }, () => request(`/nutrition/days/${date}/water`, owner.token, 'POST', { amount: 250 }, 201)));
  let dashboard = await request(`/nutrition?date=${date}`, owner.token);
  assert.equal(dashboard.day.waterMl, 2000, 'Concurrent water increments must not be lost');
  assert.equal(dashboard.target.calories, 2200, 'Future target must not replace active target');
  assert.equal(dashboard.totals.calories, 130);
  assert.equal(dashboard.summary.averages.calories, 130);
  assert.equal(dashboard.summary.missingDays, 6);
  assert.equal(dashboard.summary.averageSleep, 8);
  await request(`/nutrition/meals/${saved.id}`, other.token, 'PUT', meal, 404);
  await request(`/nutrition/meals/${saved.id}`, other.token, 'DELETE', undefined, 404);
  const otherData = await request('/nutrition/export', other.token);
  assert.equal(otherData.meals.length, 0); assert.equal(otherData.targets.length, 0);
  await request(`/nutrition?date=2026-02-29`, owner.token, 'GET', undefined, 400);
  await request('/nutrition/meals', owner.token, 'POST', { ...meal, items: [{ ...meal.items[0], calories: -1 }] }, 400);
  await request('/nutrition/ai', owner.token, 'POST', { kind: 'coach', date, text: 'Protein remaining?', locale: 'en' }, 400);
  await request(`/nutrition/meals/${saved.id}`, owner.token, 'PUT', { ...meal, items: [{ ...meal.items[0], calories: 300 }] });
  dashboard = await request(`/nutrition?date=${date}`, owner.token);
  assert.equal(dashboard.totals.calories, 300);
  console.log('PASS: real API auth, CRUD, target history, weekly coverage, overnight sleep, validation, concurrent water and account isolation');

  if (process.env.NUTRITION_PLAYWRIGHT_PATH) {
    const { chromium } = require(process.env.NUTRITION_PLAYWRIGHT_PATH);
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, timezoneId: 'Asia/Amman' });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto('http://localhost:3000/en/login');
    await page.locator('#email').fill(owner.email); await page.locator('#password').fill(password);
    await page.locator('form button[type=submit]').click();
    await page.waitForURL('**/dashboard');
    await page.goto('http://localhost:3000/en/nutrition');
    await page.getByRole('heading', { name: 'Nutrition & Lifestyle', exact: true }).waitFor();
    await page.getByText('QA rice bowl', { exact: true }).waitFor();
    const artifacts = path.resolve('..', 'artifacts', 'nutrition'); fs.mkdirSync(artifacts, { recursive: true });
    await page.screenshot({ path: path.join(artifacts, 'desktop.png'), fullPage: true });
    await page.getByRole('button', { name: 'Add meal', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Meal name', { exact: true }).fill('QA manual snack');
    await dialog.getByLabel('Food or ingredient', { exact: true }).fill('Yogurt');
    await dialog.getByLabel('Grams', { exact: true }).fill('150');
    await dialog.getByLabel('Calories', { exact: true }).fill('120');
    await dialog.getByLabel('Protein', { exact: true }).fill('15');
    await dialog.getByRole('button', { name: 'Save meal', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    await page.getByText('QA manual snack', { exact: true }).waitFor();
    for (const name of ['Meal plan', 'Lifestyle', 'Progress', 'AI coach']) {
      await page.getByRole('tab', { name, exact: true }).click();
      await page.getByRole('tabpanel').waitFor();
    }
    await page.getByRole('tab', { name: 'Today', exact: true }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(artifacts, 'mobile.png'), fullPage: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Mobile page must not overflow horizontally');
    await page.goto('http://localhost:3000/ar/nutrition');
    await page.getByRole('heading', { name: '\u0627\u0644\u062a\u063a\u0630\u064a\u0629 \u0648\u0646\u0645\u0637 \u0627\u0644\u062d\u064a\u0627\u0629', exact: true }).waitFor();
    await page.getByText('QA rice bowl', { exact: true }).waitFor();
    await page.screenshot({ path: path.join(artifacts, 'arabic-mobile.png'), fullPage: true });
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    assert.deepEqual(pageErrors, [], 'Browser page errors');
    console.log('PASS: browser login, navigation, manual meal save, all tabs, mobile overflow and Arabic RTL');
  }
  await request(`/nutrition/meals/${saved.id}`, owner.token, 'DELETE');
  const exported = await request('/nutrition/export', owner.token);
  assert.equal(exported.meals.some((entry) => entry.id === saved.id), false);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => {
  if (browser) await browser.close();
  await prisma.user.deleteMany({ where: { id: { in: users } } });
  await prisma.household.deleteMany({ where: { id: { in: households } } });
  await prisma.$disconnect();
});
