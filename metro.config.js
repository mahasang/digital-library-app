const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Register .asset extension so Metro treats bundled JS libraries
// (pdfjs-dist UMD, StPageFlip) as binary assets — not JS modules.
// Without this, Metro tries to parse them and fails on UMD syntax.
config.resolver.assetExts = [
  ...config.resolver.assetExts,
  "asset",
];

module.exports = config;
