/**
 * The part of the server that Zephyr releases. Edit it, run `pnpm build`, and promote the new version.
 * The bundle must contain every dependency, because the server runs it from a temporary folder.
 */
export async function render(): Promise<string> {
  // A separate file in the build. The server must clear it too.
  const { products } = await import('./products.ts');
  const items = products.map(product => `<li>${product.name} <b>$${product.price}</b></li>`);
  return `<h1>Winter drop</h1><ul>${items.join('')}</ul>`;
}
