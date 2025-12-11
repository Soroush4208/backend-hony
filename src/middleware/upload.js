const multer = require('multer');
const path = require('path');
const fs = require('fs');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function createUpload(destinationFolder) {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadPath = path.join(__dirname, '../../uploads', destinationFolder);
      ensureDir(uploadPath);
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now();
      const ext = path.extname(file.originalname) || '.jpg';
      cb(null, `${destinationFolder}-${uniqueSuffix}${ext}`);
    }
  });

  return multer({ storage });
}

module.exports = {
  createUpload
};

