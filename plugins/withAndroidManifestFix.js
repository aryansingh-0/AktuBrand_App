const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Custom plugin to fix AndroidManifest.xml merge conflicts
 * caused by libraries like Google Sign-In and AdMob.
 *
 * Adds:
 *   xmlns:tools="http://schemas.android.com/tools"
 *   tools:replace="android:allowBackup"
 *   android:allowBackup="false"
 */
module.exports = function withAndroidManifestFix(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    // Add tools namespace if missing
    if (!manifest.$['xmlns:tools']) {
      manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    }

    // Add tools:replace to the <application> tag to fix merge conflicts
    const application = manifest.application?.[0];
    if (application) {
      // Fix allowBackup conflict (common with Google Sign-In / AdMob)
      if (!application.$['tools:replace']) {
        application.$['tools:replace'] = 'android:allowBackup';
      }
      // Explicitly set allowBackup
      application.$['android:allowBackup'] = 'false';
    }

    return config;
  });
};
