import { localModules } from './local-modules';

export function manifest() {
  return {
    name: 'baseline-tanstack-router-rsbuild',
    remotes: Object.entries(localModules).map(([id, file]) => {
      const [alias, moduleName] = id.split('/');
      return {
        alias,
        moduleName,
        entry: new URL(file.slice(0, file.lastIndexOf('/')), location.origin).href,
      };
    }),
  };
}
