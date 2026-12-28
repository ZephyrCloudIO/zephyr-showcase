import Fastify from 'fastify';
import { renderToString } from 'react-dom/server';
import { App } from '../src/App';
import shell from '../dist/index.html?raw';

const server = Fastify();
const origin = process.env.CLIENT_ORIGIN;
if (!origin || new URL(origin).origin !== origin) {
  throw new Error('Set CLIENT_ORIGIN to the exact client deployment origin.');
}
const root = '<div id="root"></div>';
if (!shell.includes(root)) throw new Error('Missing root element in the Vite client build');
const template = shell.replace(/(\s(?:src|href)=")\//g, `$1${origin}/`);
server.get('/*', async (request, reply) => {
  const { pathname } = new URL(request.url, origin);
  if (/\.[a-z0-9]+$/i.test(pathname)) return reply.redirect(origin + pathname);
  reply.header('x-zephyr-origin', origin);
  reply.header('cache-control', 'private, no-store');
  return reply
    .type('text/html')
    .send(template.replace(root, () => `<div id="root">${renderToString(<App />)}</div>`));
});
await server.listen({
  host: process.env.HOST ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 7250),
});
