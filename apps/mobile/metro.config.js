const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The translating JSX runtime is for our own screens; libraries get React's.
config.resolver.resolveRequest = (context, name, platform) => {
  const library = context.originModulePath.includes('node_modules');
  const target = library ? name.replace(/^@i18n-jsx\//, 'react/') : name;
  return context.resolveRequest(context, target, platform);
};

module.exports = config;
