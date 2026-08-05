const multer = require("multer");

// Store uploaded file temporarily in memory.
// It will be uploaded to Cloudinary from the controller.

const storage = multer.memoryStorage();

// Allow only PDF & Images
const fileFilter = (req, file, cb) => {

  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only PDF, JPG, JPEG, PNG and WEBP files are allowed."
      ),
      false
    );
  }

};

const upload = multer({

  storage,

  fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }

});

module.exports = upload;