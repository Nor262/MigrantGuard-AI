// Screens are built with our JSX runtime, which draws every text in the chosen language.
module.exports = (api) => {
  api.cache(true);
  return { presets: [['babel-preset-expo', { jsxImportSource: '@i18n-jsx' }]] };
};
