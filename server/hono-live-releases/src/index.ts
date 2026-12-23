import { Hono } from 'hono';
import { html } from 'hono/html';

/** The values that each host gives to the release. */
export interface Bindings {
  RUNTIME: string;
}

/** The app that Zephyr releases. Both hosts run this same build. */
const app = new Hono<{ Bindings: Bindings }>();

app.get('/', async c => {
  const { products } = await import('./products.ts');
  return c.html(html`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta http-equiv="refresh" content="2">
<title>Winter drop</title>
<style>body { max-width: 40rem; margin: 3rem auto; padding: 0 1rem; font: 1rem/1.5 system-ui; }</style>
<h1>Winter drop</h1>
<ul>${products.map(product => html`<li>${product.name} <b>$${product.price}</b></li>`)}</ul>
<p>Rendered by ${c.env.RUNTIME}. See <a href="/api/products">the API</a> and <a href="/_host">the host</a>.</p>
</html>`);
});

app.get('/api/products', async c => {
  // A separate file in the build. The host must load it from the same release.
  const { products } = await import('./products.ts');
  return c.json(products);
});

app.get('/api/products/:id', async c => {
  const { products } = await import('./products.ts');
  const product = products.find(({ id }) => id === c.req.param('id'));
  return product ? c.json(product) : c.json({ error: 'Product not found' }, 404);
});

export default app;
