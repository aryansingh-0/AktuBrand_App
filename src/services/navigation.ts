import { createNavigationContainerRef } from '@react-navigation/native';

export let globalAppReady = false;
export const setGlobalAppReady = (ready: boolean) => { globalAppReady = ready; };

export const navigationRef = createNavigationContainerRef();

export function navigate(name: string, params?: any) {
  if (navigationRef.isReady() && globalAppReady) {
    navigationRef.navigate(name as any, params as any);
  } else {
    // 🛡️ Polling retry logic for cold starts (app takes >3s to load due to splash)
    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (navigationRef.isReady() && globalAppReady) {
        clearInterval(interval);
        navigationRef.navigate(name as any, params as any);
      } else if (attempts > 15) {
        // Stop trying after 7.5 seconds to prevent memory leaks
        clearInterval(interval);
      }
    }, 500);
  }
}
