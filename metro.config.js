const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Explicitly set the platform to avoid the "expo-platform" header error
config.resolver.platforms = ['android', 'ios', 'web'];

// 🛡️ Windows Stability Fix: Limit workers to prevent watcher timeouts
config.maxWorkers = 2; 


module.exports = withNativeWind(config, { 
  input: "./global.css",
  platforms: ["android", "ios"] 
});
