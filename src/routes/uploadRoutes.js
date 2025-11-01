const express = require('express');
const multer = require('multer');
const { uploadIPA, listUploads, deleteUpload, getUploadMetadata } = require('../services/uploadService');

const router = express.Router();

// Configure multer for file upload (store in memory)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.originalname.endsWith('.ipa')) {
      cb(null, true);
    } else {
      cb(new Error('Only .ipa files are allowed'));
    }
  }
});

/**
 * POST /api/upload
 * Upload IPA file
 */
router.post('/upload', upload.single('ipa'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const publicUrl = process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 3000}`;
    
    const result = await uploadIPA(req.file, publicUrl);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/upload/:uploadId
 * Get metadata for an upload
 */
router.get('/upload/:uploadId', async (req, res) => {
  try {
    const { uploadId } = req.params;
    const metadata = await getUploadMetadata(uploadId);
    
    res.json({
      success: true,
      data: {
        uploadId,
        metadata,
        bucketName: process.env.S3_BUCKET_NAME
      }
    });
  } catch (error) {
    console.error('Get upload error:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/uploads
 * List all uploads
 */
router.get('/uploads', async (req, res) => {
  try {
    const uploads = await listUploads();
    res.json({
      success: true,
      data: uploads
    });
  } catch (error) {
    console.error('List uploads error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/upload/:uploadId
 * Delete an upload
 */
router.delete('/upload/:uploadId', async (req, res) => {
  try {
    const { uploadId } = req.params;
    await deleteUpload(uploadId);
    res.json({
      success: true,
      message: 'Upload deleted successfully'
    });
  } catch (error) {
    console.error('Delete upload error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
