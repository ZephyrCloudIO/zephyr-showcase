import React, {useState} from 'react';
import {LogBox, StyleSheet} from 'react-native';

import {NavigationContainer} from '@react-navigation/native';
import {
  LocalizationContextProvider,
  QueryClient,
  QueryClientProvider,
  SnackbarContextProvider,
  ThemeProvider,
} from 'mobile-core';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';

import AnimatedBootSplash from './components/AnimatedBootSplash';
import MainNavigator from './navigation/MainNavigator';

LogBox.ignoreAllLogs();

const App = () => {
  const [isSplashVisible, setSplashVisible] = useState(true);
  const queryClient = new QueryClient();
  const hideSplashScreen = () => {
    setSplashVisible(false);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top']}>
        {isSplashVisible ? (
          <AnimatedBootSplash onAnimationEnd={hideSplashScreen} />
        ) : null}
        {/* Screens measure their insets inside the padded area. */}
        <SafeAreaProvider>
          <ThemeProvider>
            <LocalizationContextProvider>
              <QueryClientProvider client={queryClient}>
                <SnackbarContextProvider>
                  <NavigationContainer>
                    <MainNavigator />
                  </NavigationContainer>
                </SnackbarContextProvider>
              </QueryClientProvider>
            </LocalizationContextProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
