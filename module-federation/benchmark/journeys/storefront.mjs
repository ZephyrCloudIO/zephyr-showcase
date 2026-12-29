import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
const { expect: playwrightExpect } = createRequire(new URL('../../../scripts/package.json', import.meta.url))(
  '@playwright/test'
);

// Apply the same readiness budget to all asynchronous features.
const expect = playwrightExpect.configure({ timeout: 30000 });

export async function ready(page) {
  await expect(page.locator('#products .card')).toHaveCount(6);
  await expect(page.locator('.recs .card')).toHaveCount(4);
  await expect(page.locator('#account')).toContainText('Release channels');
  await expect(page.locator('#cart .total')).toContainText('$160.00');
  await expect(page.locator('#campaign')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Split' })).toBeEnabled();
  await expect(page.getByRole('alert')).toHaveCount(0);
}

export async function shop(page) {
  const cards = page.locator('#products .card');
  await page.getByRole('button', { name: 'Apparel' }).click();
  await expect(cards).toHaveCount(3);
  await page.getByLabel('Sort products').selectOption('1');
  await expect(cards.first()).toContainText('Rolldown Studio Cap');
  await page.getByRole('searchbox').fill('nonexistent');
  await page.getByText('Reset Filters').click();
  await expect(cards).toHaveCount(6);
  await page.locator('#products').getByText('Edge Hoodie').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('L', { exact: true }).click();
  await dialog.getByText('Add to cart').click();
  await expect(page.locator('.count')).toHaveText('4');
  await page.getByLabel('Remove one Edge Hoodie L').click();
  await page.getByLabel('Add one Edge Hoodie M').click();
  await expect(page.locator('#cart .total')).toContainText('$230.40');
  const start = await page.evaluate(() => performance.now());
  await page.getByText('Proceed to Checkout').click();
  await dialog.getByText('Place demo order · $230.40').click();
  await expect(dialog).toContainText('Demo order confirmed');
  const elapsed = (await page.evaluate(() => performance.now())) - start;
  await page.keyboard.press('Escape');
  await expect(page.locator('.count')).toHaveText('0');
  return elapsed;
}

export async function inspect(page) {
  await page.getByText('Inspect Config').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'v2.0' }).click();
  await expect(page.locator('#cart')).toHaveAttribute('data-ds', 'v2');
  await page.getByRole('button', { name: 'Split' }).click();
  await expect(page.locator('.recs .aurora-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'v1.4' }).click();
  await expect(page.locator('.aurora-card')).toHaveCount(0);
}

export const routes = {
  '/products?category=Apparel&q=hoodie': page => expect(page.locator('.card')).toHaveCount(1),
  '/products/field-jacket': page =>
    expect(page.getByRole('heading', { name: /Federation Field Jacket/i })).toBeVisible(),
  '/checkout': page => expect(page.locator('.total')).toBeVisible(),
  '/products/missing': page => expect(page.getByText('Page not found')).toBeVisible(),
};

const hash = data => createHash('sha256').update(data).digest('hex');

// Run outside timed samples. Content hashes and deployment origins differ between bundlers.
export async function capture(page, path) {
  await page.locator('#campaign').scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  const markup = await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images, async image => {
        try {
          await image.decode();
        } catch (error) {
          throw new Error('Could not decode ' + (image.currentSrc || image.src), { cause: error });
        }
      })
    );
    scrollTo({ top: 0, behavior: 'instant' });
    const root = document.querySelector('.page').cloneNode(true);
    // Angular keeps its inspector in the DOM while closed. Compare names and exposes.
    const config = root.querySelector('dialog[aria-labelledby="config-title"] pre');
    if (config) {
      const info = JSON.parse(config.textContent);
      info.host.url = '<deployment>';
      for (const remote of info.remotes) remote.entry = '<deployment>';
      config.textContent = JSON.stringify(info);
    }
    root.querySelector('#release')?.remove();
    root.querySelector('[href="#release"]')?.remove();
    for (const el of root.querySelectorAll('*')) {
      for (const attr of [...el.attributes]) {
        if (/^(_ng|ng-version|src$|srcset$)/.test(attr.name)) el.removeAttribute(attr.name);
      }
    }
    return root.outerHTML.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><');
  });
  assert.ok(markup.length > 0);
  const png = await page.screenshot({
    path,
    fullPage: true,
    animations: 'disabled',
    style: '#release, [href="#release"] { display: none !important }',
  });
  return { markup: hash(markup), pixels: hash(png) };
}
