import { platformAndroid } from '@rock-js/platform-android';
import { platformIOS } from '@rock-js/platform-ios';
import { pluginMetro } from '@rock-js/plugin-metro';
import { zephyrMetroRNEFPlugin } from 'zephyr-metro-plugin';

export default {
  bundler: pluginMetro(),
  platforms: {
    ios: platformIOS(),
    android: platformAndroid(),
  },
  remoteCacheProvider: null,
  // Rock is the new name of RNEF. The Zephyr plugin works with both.
  // It adds the bundle-mf-host and bundle-mf-remote commands.
  plugins: [zephyrMetroRNEFPlugin()],
};
