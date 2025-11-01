const AdmZip = require('adm-zip');
const plist = require('plist');
const path = require('path');

/**
 * Parse IPA file and extract metadata from Info.plist
 * @param {Buffer} fileBuffer - IPA file buffer
 * @returns {Promise<Object>} - Parsed app metadata
 */
async function parseIPA(fileBuffer) {
  try {
    const zip = new AdmZip(fileBuffer);
    const zipEntries = zip.getEntries();
    
    // Find Info.plist in the IPA
    let infoPlistEntry = null;
    let appName = null;
    
    for (const entry of zipEntries) {
      // Look for Payload/*.app/Info.plist
      if (entry.entryName.match(/Payload\/[^/]+\.app\/Info\.plist$/)) {
        infoPlistEntry = entry;
        // Extract app name from path
        const match = entry.entryName.match(/Payload\/([^/]+)\.app\//);
        if (match) {
          appName = match[1];
        }
        break;
      }
    }
    
    if (!infoPlistEntry) {
      throw new Error('Info.plist not found in IPA file');
    }
    
    // Parse plist
    const plistContent = infoPlistEntry.getData().toString('utf8');
    const plistData = plist.parse(plistContent);
    
    // Extract relevant metadata
    const metadata = {
      bundleIdentifier: plistData.CFBundleIdentifier,
      bundleVersion: plistData.CFBundleVersion || plistData.CFBundleShortVersionString,
      bundleShortVersion: plistData.CFBundleShortVersionString,
      bundleName: plistData.CFBundleName || plistData.CFBundleDisplayName || appName,
      bundleDisplayName: plistData.CFBundleDisplayName || plistData.CFBundleName || appName,
      minimumOSVersion: plistData.MinimumOSVersion || '10.0',
      platformVersion: plistData.DTPlatformVersion,
      sdkName: plistData.DTSDKName
    };
    
    // Find app icon
    let iconFileName = null;
    if (plistData.CFBundleIcons) {
      const primaryIcon = plistData.CFBundleIcons.CFBundlePrimaryIcon;
      if (primaryIcon && primaryIcon.CFBundleIconFiles) {
        iconFileName = primaryIcon.CFBundleIconFiles[primaryIcon.CFBundleIconFiles.length - 1];
      }
    } else if (plistData.CFBundleIconFiles) {
      iconFileName = plistData.CFBundleIconFiles[plistData.CFBundleIconFiles.length - 1];
    }
    
    metadata.iconFileName = iconFileName;
    
    return metadata;
  } catch (error) {
    throw new Error(`Failed to parse IPA: ${error.message}`);
  }
}

module.exports = {
  parseIPA
};
