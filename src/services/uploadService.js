const fs = require('fs');
const path = require('path');
const { s3, bucketName } = require('../config/s3');
const { parseIPA } = require('../utils/ipaParser');
const { generateManifest } = require('../utils/manifestGenerator');
const { v4: uuidv4 } = require('uuid');

/**
 * Upload IPA file to S3 and create manifest
 * @param {Object} file - Multer file object
 * @param {string} publicUrl - Public URL of the application
 * @returns {Promise<Object>} - Upload result with URLs
 */
async function uploadIPA(file, publicUrl) {
  try {
    // Generate unique ID for this upload
    const uploadId = uuidv4();
    
    // Parse IPA to get metadata
    const metadata = await parseIPA(file.buffer);
    
    // Create S3 key (path) for the IPA file
    const ipaKey = `ipas/${uploadId}/${file.originalname}`;
    
    // Upload IPA to S3
    const uploadParams = {
      Bucket: bucketName,
      Key: ipaKey,
      Body: file.buffer,
      ContentType: 'application/octet-stream',
      ACL: 'public-read'
    };
    
    await s3.upload(uploadParams).promise();
    
    // Get public URL for the IPA
    const ipaUrl = `https://${bucketName}.s3.amazonaws.com/${ipaKey}`;
    
    // Generate manifest
    const manifestContent = generateManifest({
      ipaUrl,
      metadata,
      iconUrl: null // We could extract and upload icon if needed
    });
    
    // Upload manifest to S3
    const manifestKey = `manifests/${uploadId}/manifest.plist`;
    const manifestParams = {
      Bucket: bucketName,
      Key: manifestKey,
      Body: manifestContent,
      ContentType: 'application/xml',
      ACL: 'public-read'
    };
    
    await s3.upload(manifestParams).promise();
    
    // Upload metadata JSON for API access
    const metadataKey = `manifests/${uploadId}/metadata.json`;
    const metadataParams = {
      Bucket: bucketName,
      Key: metadataKey,
      Body: JSON.stringify(metadata, null, 2),
      ContentType: 'application/json',
      ACL: 'public-read'
    };
    
    await s3.upload(metadataParams).promise();
    
    // Get public URL for the manifest
    const manifestUrl = `https://${bucketName}.s3.amazonaws.com/${manifestKey}`;
    
    // Create installation URL (itms-services protocol)
    const installUrl = `itms-services://?action=download-manifest&url=${encodeURIComponent(manifestUrl)}`;
    
    // Create web page URL for this installation
    const installPageUrl = `${publicUrl}/install/${uploadId}`;
    
    return {
      uploadId,
      metadata,
      ipaUrl,
      manifestUrl,
      installUrl,
      installPageUrl,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }
}

/**
 * Get metadata for an upload
 * @param {string} uploadId - Upload ID
 * @returns {Promise<Object>} - Upload metadata
 */
async function getUploadMetadata(uploadId) {
  try {
    const metadataKey = `manifests/${uploadId}/metadata.json`;
    const params = {
      Bucket: bucketName,
      Key: metadataKey
    };
    
    const data = await s3.getObject(params).promise();
    const metadata = JSON.parse(data.Body.toString('utf8'));
    
    return metadata;
  } catch (error) {
    if (error.code === 'NoSuchKey') {
      throw new Error('Upload not found');
    }
    throw new Error(`Failed to get metadata: ${error.message}`);
  }
}

/**
 * Get list of uploaded IPAs from S3
 * @returns {Promise<Array>} - List of uploads
 */
async function listUploads() {
  try {
    const params = {
      Bucket: bucketName,
      Prefix: 'ipas/',
      Delimiter: '/'
    };
    
    const data = await s3.listObjectsV2(params).promise();
    
    // Extract upload IDs from common prefixes
    const uploads = [];
    if (data.CommonPrefixes) {
      for (const prefix of data.CommonPrefixes) {
        const uploadId = prefix.Prefix.split('/')[1];
        if (uploadId) {
          uploads.push({ uploadId });
        }
      }
    }
    
    return uploads;
  } catch (error) {
    throw new Error(`Failed to list uploads: ${error.message}`);
  }
}

/**
 * Delete an upload from S3
 * @param {string} uploadId - Upload ID to delete
 * @returns {Promise<void>}
 */
async function deleteUpload(uploadId) {
  try {
    // List all objects with this upload ID
    const listParams = {
      Bucket: bucketName,
      Prefix: `ipas/${uploadId}/`
    };
    
    const listedObjects = await s3.listObjectsV2(listParams).promise();
    
    if (listedObjects.Contents.length === 0) {
      throw new Error('Upload not found');
    }
    
    // Delete IPA files
    const deleteParams = {
      Bucket: bucketName,
      Delete: {
        Objects: listedObjects.Contents.map(({ Key }) => ({ Key }))
      }
    };
    
    await s3.deleteObjects(deleteParams).promise();
    
    // Delete manifest files
    const manifestListParams = {
      Bucket: bucketName,
      Prefix: `manifests/${uploadId}/`
    };
    
    const manifestObjects = await s3.listObjectsV2(manifestListParams).promise();
    
    if (manifestObjects.Contents.length > 0) {
      const deleteManifestParams = {
        Bucket: bucketName,
        Delete: {
          Objects: manifestObjects.Contents.map(({ Key }) => ({ Key }))
        }
      };
      
      await s3.deleteObjects(deleteManifestParams).promise();
    }
  } catch (error) {
    throw new Error(`Failed to delete upload: ${error.message}`);
  }
}

module.exports = {
  uploadIPA,
  getUploadMetadata,
  listUploads,
  deleteUpload
};
