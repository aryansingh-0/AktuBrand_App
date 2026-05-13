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

    // Fix allowBackup conflict (common with Google Sign-In / AdMob)
    const application = manifest.application?.[0];
    if (application) {
      if (!application.$['tools:replace']) {
        application.$['tools:replace'] = 'android:allowBackup';
      } else if (!application.$['tools:replace'].includes('android:allowBackup')) {
        application.$['tools:replace'] += ',android:allowBackup';
      }
      application.$['android:allowBackup'] = 'false';

      // 📱 Android 16 Foldable / Large Screen Compliance:
      // Remove strict PORTRAIT orientation locks to satisfy Google Play Console warnings.
      const activities = application.activity || [];
      
      // 1. Fix GMS Barcode Scanner Activity
      const gmsActivityName = "com.google.mlkit.vision.codescanner.internal.GmsBarcodeScanningDelegateActivity";
      let gmsActivity = activities.find(a => a.$['android:name'] === gmsActivityName);
      if (!gmsActivity) {
        gmsActivity = { $: { 'android:name': gmsActivityName } };
        activities.push(gmsActivity);
      }
      gmsActivity.$['android:screenOrientation'] = 'unspecified';
      if (!gmsActivity.$['tools:replace']) gmsActivity.$['tools:replace'] = '';
      if (!gmsActivity.$['tools:replace'].includes('android:screenOrientation')) {
        gmsActivity.$['tools:replace'] = gmsActivity.$['tools:replace'] 
          ? gmsActivity.$['tools:replace'] + ',android:screenOrientation' 
          : 'android:screenOrientation';
      }

      // 2. We don't override MainActivity here because Expo controls it via app.json
    }

    return config;
  });
};
