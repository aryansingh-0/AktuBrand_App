const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Explicitly set the platform to avoid the "expo-platform" header error
config.resolver.platforms = ['android', 'ios', 'web'];



// 🛡️ Windows Stability Fix: Limit workers and increase stability
config.maxWorkers = 1; 

module.exports = withNativeWind(config, { 
  input: "./global.css",
  platforms: ["android", "ios"] 
});
