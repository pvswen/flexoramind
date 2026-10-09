import { test, expect, type Page } from '@playwright/test';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { randomUUID } from 'node:crypto';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) throw new Error('E2E must run against Firebase emulators');
const app = getApps()[0] || initializeApp({ projectId: 'demo-flexoramind' });
const db = getFirestore(app);
const password = 'SmokeTest!2026';
let uid: string;
let email: string;

test.beforeEach(async () => {
  uid = randomUUID();
  email = `smoke-${uid}@example.test`;
  await getAuth(app).createUser({ uid, email, password, emailVerified: true });
  await db.doc(`users/${uid}`).set({
    name: 'Pessoa de teste', email, role: 'student', xp: 0, days: {}, diary: {}, shopping: {}, challenges: {}, workouts: {}, guiaPage: 1,
    dob: '1990-01-01', gender: 'other', height: 1.75, weight: 70, weightGoal: 68, photoURL: '', startDate: '2026-09-01',
    tutorialCompleted: true, settings: { theme: 'light', notifications: false, hydrationReminders: false, allAnimations: false, animationProfile: 'off' },
  });
});
test.afterEach(async () => {
  await db.recursiveDelete(db.doc(`users/${uid}`));
  await getAuth(app).deleteUser(uid).catch(() => undefined);
  const created = await getAuth(app).getUserByEmail(email).catch(() => null);
  if (created) { await db.recursiveDelete(db.doc(`users/${created.uid}`)); await getAuth(app).deleteUser(created.uid); }
});

async function login(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.getByPlaceholder('seu@email.com').fill(email);
  await page.getByPlaceholder('Sua senha', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.getByRole('button', { name: 'Abrir início', exact: true }).click();
  await expect(page.locator('.app-content-frame[data-tab="dashboard"]')).toBeVisible();
}

test('email login, main screens, profile and persisted free plan', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await login(page);
  if (info.project.name === 'desktop') {
    const nav = page.locator('aside');
    for (const [label, tab] of [['Treinos', 'treinos'], ['Refeições', 'refeicoes'], ['Agenda', 'calendario'], ['Saúde', 'saude']] as const) {
      await nav.getByRole('button', { name: label, exact: true }).first().click();
      await expect(page.locator(`.app-content-frame[data-tab="${tab}"]`)).toBeVisible();
      await expect(page.getByText('Erro ao carregar esta página')).toHaveCount(0);
    }
    await nav.getByRole('button', { name: 'Perfil', exact: true }).first().click();
    await page.getByPlaceholder('Seu nome', { exact: true }).fill('Pedro Vinicius');
    await page.getByRole('button', { name: 'Salvar perfil', exact: true }).click();
    await expect.poll(async () => (await db.doc(`users/${uid}`).get()).get('name')).toBe('Pedro Vinicius').catch(async error => {
      throw new Error(`${error.message}\nUI before cleanup: ${await page.locator('body').innerText()}\nQueue: ${await page.evaluate(userId => localStorage.getItem(`flexoramind:sync:${userId}`), uid)}`);
    });
    await expect(page.getByText('FlexoraMind Free', { exact: true })).toBeVisible();
  }
  await page.reload();
  await expect(page.locator('.app-content-frame[data-tab="dashboard"]')).toBeVisible();
  expect(errors).toEqual([]);
  expect((await db.doc(`users/${uid}`).get()).get('isDeveloper')).toBeUndefined();
});

test('new email onboarding persists a complete non-privileged profile without a photo', async ({ page }) => {
  await getAuth(app).deleteUser(uid);
  await db.recursiveDelete(db.doc(`users/${uid}`));
  await page.goto('/');
  // Fluxo do onboarding redesenhado em 12/09: boas-vindas → escolha → 5 passos.
  await page.getByRole('button', { name: 'Começar Gratuitamente', exact: true }).click();
  await page.getByRole('button', { name: 'Cadastrar com email', exact: true }).click();
  const signupStarted = Date.now();
  await page.getByPlaceholder('seu@email.com').fill(email);
  await page.getByPlaceholder('Mínimo 8 caracteres').fill(password);
  await page.getByPlaceholder('Repita sua senha').fill(password);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByPlaceholder('Seu nome ou apelido', { exact: true }).fill('Cadastro novo');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Selecionar data', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByPlaceholder('Ex: 175').fill('175');
  await page.getByPlaceholder('Ex: 72.5').fill('70');
  await page.getByPlaceholder('Ex: 68.0').fill('68');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  // Respect the existing 2.5-second signup anti-automation guard.
  await expect.poll(() => Date.now() - signupStarted).toBeGreaterThanOrEqual(2600);
  await page.getByRole('button', { name: 'Concluir cadastro', exact: true }).click();
  await expect.poll(async () => {
    const created = await getAuth(app).getUserByEmail(email).catch(() => null);
    return created ? (await db.doc(`users/${created.uid}`).get()).get('name') : null;
  }, { timeout: 15_000 }).toBe('Cadastro novo');
  const created = await getAuth(app).getUserByEmail(email);
  const profile = (await db.doc(`users/${created.uid}`).get()).data()!;
  expect(profile).toMatchObject({ photoURL: '', height: 1.75, weight: 70, role: 'student', xp: 0 });
  expect(profile.isDeveloper).toBeUndefined();
  expect(profile.settings).toBeDefined();
});

for (const schema of [1, 2]) test(`daily check-in survives offline reload and merges another device (schema ${schema})`, async ({ page, context }) => {
  if (schema === 2) await db.doc(`users/${uid}`).update({ dataSchemaVersion: 2 });
  await login(page);
  const day = await page.evaluate(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const checkinRef = schema === 2 ? db.doc(`users/${uid}/records/dailyCheckins~${day}`) : db.doc(`users/${uid}`);
  const hydration = async () => {
    const data = (await checkinRef.get()).data();
    return schema === 2 ? data?.value?.hydration : data?.dailyCheckins?.[day]?.hydration;
  };
  await page.getByRole('button', { name: 'Adicionar 250ml de água', exact: true }).click();
  await expect.poll(hydration).toBe(250);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Adicionar 250ml de água', exact: true }).click();
  await expect.poll(() => page.evaluate(userId => JSON.parse(localStorage.getItem(`flexoramind:sync:${userId}`) || '[]').length, uid)).toBeGreaterThan(0);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Adicionar 250ml de água', exact: true })).toBeVisible();
  await db.doc(`users/${uid}`).update({ name: 'Alterado em outro dispositivo' });
  await context.setOffline(false);
  await expect.poll(hydration, { timeout: 25_000 }).toBe(500);
  await expect.poll(async () => (await db.doc(`users/${uid}`).get()).get('name')).toBe('Alterado em outro dispositivo');
});

test('invalid login shows an error and keeps the user in onboarding', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await page.getByPlaceholder('seu@email.com').fill(email);
  await page.getByPlaceholder('Sua senha', { exact: true }).fill('incorrect-password');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.locator('[data-tab="dashboard"]')).toHaveCount(0);
  await expect(page.getByText(/inválid|incorret|credencia|Falha ao entrar/i).first()).toBeVisible();
});

test('emergency support opens without login and survives an offline reload', async ({ page, context }) => {
  const failures: string[] = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('requestfailed', request => { if (request.url().includes('/assets/')) failures.push(`${request.url()}: ${request.failure()?.errorText}`); });
  await page.goto('/');
  await page.getByRole('link', { name: 'Preciso de ajuda agora' }).click();
  await expect(page.getByRole('link', { name: /SAMU/ })).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise<void>(resolve => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
    const assets: string[] = await fetch('/precache-manifest.json').then(r => r.json());
    for (const asset of assets) if (!(await caches.match(asset))) throw new Error(`Asset missing in offline cache: ${asset}`);
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('link', { name: /SAMU/ }), JSON.stringify(failures)).toBeVisible();
});
