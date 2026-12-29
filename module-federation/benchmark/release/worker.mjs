// Bind this handler to one immutable release per preview version.
// The SSR renderer must use the same stable modules as the selected client.
export function preview(release, render) {
  return {
    async fetch(request) {
      const path = new URL(request.url).pathname;
      const { name, client, manifestHash, revision, files, origin, product, html } = release;
      const router = name === 'tanstack-router-rsbuild';
      if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
      if (router && path === '/mf-manifest.json')
        return new Response(request.method === 'HEAD' ? null : release.inspector, {
          headers: { 'content-type': 'application/json' },
        });
      if (
        path !== '/' &&
        !(
          router &&
          ['/products', '/products/field-jacket', '/products/missing', '/checkout'].includes(path)
        )
      ) {
        return files.includes(path.slice(1))
          ? Response.redirect(client + path, 302)
          : new Response(null, { status: 404 });
      }
      const headers = new Headers({
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'private, no-store',
        'x-zephyr-edge-shake': 'RELEASE-LINKED',
        'x-zephyr-manifest-hash': manifestHash,
        'x-zephyr-linker-revision': revision,
        'x-zephyr-client': client,
      });
      let shell = html.replace(/(\s(?:src|href)=")\/(?!\/)/g, (_, attr) => attr + client + '/');
      if (name === 'ssr-runtime-remotes') {
        const response = await render(false);
        const markup = (await response.text()).match(/<div id="root">[\s\S]*?<\/script>/)?.[0];
        if (
          !response.ok ||
          response.headers.get('x-zephyr-origin') !== origin ||
          response.headers.get('x-zephyr-remote-origin') !== product ||
          response.headers.get('x-zephyr-cohort') !== 'stable' ||
          !markup?.includes('data-build="stable"')
        ) {
          return new Response('Mismatched server release', { status: 503 });
        }
        for (const key of ['x-zephyr-cohort', 'x-zephyr-remote-origin', 'x-zephyr-origin'])
          headers.set(key, response.headers.get(key));
        shell = shell.replace('<div id="root"></div>', () => markup);
      }
      return new Response(request.method === 'HEAD' ? null : shell, { headers });
    },
  };
}
