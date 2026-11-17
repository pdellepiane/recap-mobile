// Sentry wrapper = Expo default config + debug IDs for source maps.
const { getSentryExpoConfig } = require('@sentry/react-native/metro');
const fs = require('node:fs');
const path = require('node:path');

const config = getSentryExpoConfig(__dirname);

/**
 * Resolve uuid to its CommonJS build. uuid@9's package exports send Metro to
 * `wrapper.mjs`, which breaks under Metro + mixpanel-react-native:
 *   Cannot read properties of undefined (reading 'v1')
 */
function resolveUuidCjs(fromFile) {
  const searchRoots = [
    fromFile ? path.dirname(fromFile) : null,
    path.join(__dirname, 'node_modules/mixpanel-react-native'),
    __dirname,
  ].filter(Boolean);

  for (const root of searchRoots) {
    try {
      const pkgDir = path.dirname(require.resolve('uuid/package.json', { paths: [root] }));
      const cjs = path.join(pkgDir, 'dist', 'index.js');
      if (fs.existsSync(cjs)) {
        return cjs;
      }
    } catch {
      // try next root
    }
  }
  return null;
}

const upstreamResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'uuid') {
    const filePath = resolveUuidCjs(context.originModulePath);
    if (filePath) {
      return { filePath, type: 'sourceFile' };
    }
  }

  if (typeof upstreamResolveRequest === 'function') {
    return upstreamResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
