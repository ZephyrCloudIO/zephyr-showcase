import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { names } from './shared/remotes';
import { App } from './App';
import { createStoreRuntime, loadContainer, withTimeout, type Modules } from './federation';
import { RENDER_INFO_ID, type RenderInfo } from './render-info';
import { localInfo } from './local-info';
import './shared/store.css';

async function start() {
  const root = document.getElementById('root')!;
  const serialized = document.getElementById(RENDER_INFO_ID)?.textContent;
  const info: RenderInfo = serialized ? JSON.parse(serialized) : localInfo(location.origin, 'Browser only');
  const runtime = createStoreRuntime();
  const entries = await Promise.all(
    names.map(async key => {
      const origin = key === 'product' ? info.remoteOrigin : info.origins[key];
      if (!origin || info.unavailable.includes(key)) return [key, undefined];
      try {
        return [key, await withTimeout(loadContainer(runtime, key, origin))];
      } catch (error) {
        console.warn(`Cannot load ${key}:`, error);
        return [key, undefined];
      }
    })
  );
  const modules = Object.fromEntries(entries) as Partial<Modules>;
  const missing = names.filter(key => !modules[key]);
  // Never hydrate different markup if a remote failed between SSR and startup.
  const clientFallback = !!serialized && missing.length !== info.unavailable.length;
  const app = (
    <StrictMode>
      <App
        info={{ ...info, unavailable: missing, clientFallback }}
        modules={modules}
        browserDemo={!serialized}
      />
    </StrictMode>
  );

  if (serialized && !clientFallback) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

void start();
