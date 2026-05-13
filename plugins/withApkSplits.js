const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withApkSplits(config) {
  return withAppBuildGradle(config, async config => {
    // Enable ABI splits for APKs to reduce file size drastically.
    // This generates separate APKs (e.g. app-arm64-v8a-release.apk) instead of one massive universal APK.
    config.modResults.contents = config.modResults.contents.replace(
      /def enableSeparateBuildPerCPUArchitecture = false/,
      'def enableSeparateBuildPerCPUArchitecture = true'
    );
    return config;
  });
};
