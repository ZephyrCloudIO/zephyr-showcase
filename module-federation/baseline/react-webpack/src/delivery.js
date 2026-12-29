import { localModules } from './local-modules';

export const host = 'baseline-react-webpack';
export const shared = 'One local React installation';
export const remotes = [...new Set(Object.keys(localModules).map(id => id.split('/')[0]))].map(
  name => {
    const modules = Object.entries(localModules).filter(([id]) => id.startsWith(name + '/'));
    const file = modules[0][1];
    return {
      name,
      exposes: Object.fromEntries(modules),
      filename: '',
      entry: file.slice(0, file.lastIndexOf('/')),
    };
  }
);
export const getInstance = () => ({ options: { remotes } });
