require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 IPA Installer server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`☁️  S3 Bucket: ${process.env.S3_BUCKET_NAME}`);
  console.log(`🌐 Public URL: ${process.env.PUBLIC_URL || `http://localhost:${PORT}`}`);
});
