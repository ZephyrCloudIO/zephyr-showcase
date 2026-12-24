const path = require('node:path');
const { withModuleFederation } = require('@module-federation/metro');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withZephyr } = require('zephyr-metro-plugin');
const { dependencies } = require('./package.json');

const sharedVersion = (name) => ({
  version: dependencies[name],
  requiredVersion: dependencies[name],
});

/** @type {import('@react-native/metro-config').MetroConfig} */
const metroConfig = {
  resolver: { useWatchman: false },
  watchFolders: [path.resolve(__dirname, '../../node_modules')],
  serializer: {
    // Rock 0.15 runs Libraries/Core/InitializeCore first. React Native 0.87 and
    // later need setup-env instead, or the app starts without its environment.
    getModulesRunBeforeMainModule: () => [
      require.resolve('react-native/setup-env'),
    ],
  },
};

const federationConfig = {
  name: 'MFExampleHost',
  remotes: {
    MFTextEditor: 'MFTextEditor@http://localhost:8082/mf-manifest.json',
    MFNotesList: 'MFNotesList@http://localhost:8083/mf-manifest.json',
  },
  shared: {
    react: { singleton: true, eager: true, ...sharedVersion('react') },
    'react-native': {
      singleton: true,
      eager: true,
      ...sharedVersion('react-native'),
    },
    'react-native-pell-rich-editor': {
      singleton: true,
      eager: true,
      ...sharedVersion('react-native-pell-rich-editor'),
    },
    'react-native-webview': {
      singleton: true,
      eager: true,
      ...sharedVersion('react-native-webview'),
    },
  },
  shareStrategy: 'loaded-first',
  runtimePlugins: [path.resolve(__dirname, './runtime-plugin.ts')],
};

// Do not set unstable_patchInitializeCore. It patches a file that React Native
// 0.87 and later do not run first, so the federation runtime would start too late.
const federatedConfig = withModuleFederation(
  mergeConfig(getDefaultConfig(__dirname), metroConfig),
  federationConfig,
  {
    flags: {
      unstable_patchHMRClient: true,
      unstable_patchRuntimeRequire: true,
    },
  }
);

// Zephyr works only in the bundle-mf-host and bundle-mf-remote commands.
// The dev server uses the localhost remotes.
module.exports = withZephyr()(federatedConfig);
