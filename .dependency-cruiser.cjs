// Architecture boundaries between workspaces. Rules inside apps/web live in its architecture test.
module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: { path: '^(apps|packages)/' }, to: { circular: true } },
    { name: 'packages-not-to-apps', severity: 'error', from: { path: '^packages/' }, to: { path: '^apps/' } },
    { name: 'apps-independent', severity: 'error', from: { path: '^apps/([^/]+)/' }, to: { path: '^apps/', pathNot: '^apps/$1/' } },
  ],
  options: { doNotFollow: { path: 'node_modules' }, exclude: { path: '(node_modules|dist|[.]next|[.]expo)' } },
};
