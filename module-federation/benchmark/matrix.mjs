export const mixed = 'react-vite-rspack-webpack';
export const ssr = 'ssr-runtime-remotes';
export const router = 'tanstack-router-rsbuild';
export const examples = {
  'angular-rspack': ['rspack'],
  'angular-vite': ['vite'],
  'react-rsbuild': ['rsbuild'],
  [mixed]: ['vite', 'rspack', 'webpack'],
  'react-webpack': ['webpack'],
  [ssr]: ['vite'],
  [router]: ['rsbuild'],
};
export const modes = (name, publicOnly = false) => [
  ...examples[name],
  'classic',
  ...(publicOnly ? [] : ['composed']),
];
