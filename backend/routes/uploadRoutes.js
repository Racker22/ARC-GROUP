const express = require("express");
const multer = require("multer");
const fs = require("fs");

const router = express.Router();

const cloudinary = require("../config/cloudinary");

const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP allowed"));
    }
  }
});

router.post(
  "/",
  upload.single("image"),
  async (req, res) => {

    try {

  const result =
  await cloudinary.uploader.upload(
  req.file.path,
  {
    folder: "arc-group-projects",

    transformation: [
      {
        quality: "auto"
      },
      {
        fetch_format: "auto"
      }
    ]
  }
);

fs.unlinkSync(req.file.path);

  res.json({
    success: true,
    imageUrl: result.secure_url,
    publicId: result.public_id
  });

} catch (error) {

      console.error(error);

      res.status(500).json({
        success: false
        
      });

    }

  }
);

module.exports = router;
