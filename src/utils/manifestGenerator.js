const plist = require('plist');

/**
 * Generate iOS OTA installation manifest (plist)
 * @param {Object} params - Manifest parameters
 * @param {string} params.ipaUrl - URL to IPA file
 * @param {Object} params.metadata - App metadata from IPA parser
 * @param {string} params.iconUrl - URL to app icon (optional)
 * @returns {string} - XML plist manifest
 */
function generateManifest({ ipaUrl, metadata, iconUrl }) {
  const manifest = {
    items: [
      {
        assets: [
          {
            kind: 'software-package',
            url: ipaUrl
          }
        ],
        metadata: {
          'bundle-identifier': metadata.bundleIdentifier,
          'bundle-version': metadata.bundleVersion,
          'kind': 'software',
          'title': metadata.bundleDisplayName || metadata.bundleName
        }
      }
    ]
  };
  
  // Add icon if available
  if (iconUrl) {
    manifest.items[0].assets.push({
      kind: 'display-image',
      url: iconUrl
    });
    manifest.items[0].assets.push({
      kind: 'full-size-image',
      url: iconUrl
    });
  }
  
  // Convert to plist XML format
  return plist.build(manifest);
}

module.exports = {
  generateManifest
};
