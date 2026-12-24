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
};

// The host provides the shared modules.
const fromHost = (name) => ({
  singleton: true,
  eager: false,
  import: false,
  ...sharedVersion(name),
});

const federationConfig = {
  name: 'MFTextEditor',
  filename: 'MFTextEditor.bundle',
  exposes: {
    './text-editor': './src/text-editor/text-editor.tsx',
  },
  shared: {
    react: fromHost('react'),
    'react-native': fromHost('react-native'),
    'react-native-pell-rich-editor': fromHost('react-native-pell-rich-editor'),
    'react-native-webview': fromHost('react-native-webview'),
  },
  shareStrategy: 'version-first',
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
