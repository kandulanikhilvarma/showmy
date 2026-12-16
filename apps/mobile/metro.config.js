// The phone app shares its ranking and data rules with the web app through
// ../../src/shared. Metro watches that folder, and any package a shared file
// imports (zod, @supabase/supabase-js) resolves from this app's node_modules,
// never from the web app's.
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const sharedRoot = path.resolve(projectRoot, "../../src/shared");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [...(config.watchFolders ?? []), sharedRoot];

const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = upstream ?? context.resolveRequest;
  const fromShared = context.originModulePath.startsWith(sharedRoot + path.sep);
  const isPackage = !moduleName.startsWith(".") && !path.isAbsolute(moduleName);
  if (fromShared && isPackage) {
    return resolve({ ...context, originModulePath: path.join(projectRoot, "package.json") }, moduleName, platform);
  }
  return resolve(context, moduleName, platform);
};

module.exports = config;
