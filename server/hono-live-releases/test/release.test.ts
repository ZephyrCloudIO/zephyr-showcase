import { expect, test } from 'vitest';
import app from '../src/index.ts';

const request = (path: string) => app.request(path, {}, { RUNTIME: 'the test' });

test('renders the page with the name of the host', async () => {
  const response = await request('/');
  expect(response.status).toBe(200);
  const page = await response.text();
  expect(page).toContain('Edge Hoodie');
  expect(page).toContain('Rendered by the test');
});

test('returns the products', async () => {
  const response = await request('/api/products');
  expect(await response.json()).toHaveLength(3);
});

test('returns one product, or 404', async () => {
  expect(await (await request('/api/products/cap')).json()).toMatchObject({ price: 32 });
  expect((await request('/api/products/none')).status).toBe(404);
});
