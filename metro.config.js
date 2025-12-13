const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for react-dom
config.resolver.sourceExts.push('jsx', 'js', 'ts', 'tsx');

module.exports = config;
