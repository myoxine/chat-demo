// Learn more https://docs.expo.dev/guides/monorepos/
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Monorepo root (two levels up from apps/mobile)
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 1. Watch all files within the monorepo
config.watchFolders = [workspaceRoot];

// 2. Let Metro know where to resolve packages and in what order
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// NOTE: We intentionally do NOT set `disableHierarchicalLookup = true`.
// npm only partially hoists Expo's deps (e.g. expo-asset stays nested under
// node_modules/expo/node_modules), so Metro needs hierarchical fallback to
// resolve them. Disabling it breaks bundling on this monorepo layout.

module.exports = config;
