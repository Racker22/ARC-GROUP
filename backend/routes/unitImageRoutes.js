const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");

const upload = require("../middleware/upload");

const {

  uploadImages,

  getImages,

  deleteImage,

} = require("../controllers/unitImageController");

router.post(
  "/",
  auth,
  upload.array("images", 20),
  uploadImages
);

router.get(
  "/:unitId",
  auth,
  getImages
);

router.delete(
  "/:id",
  auth,
  deleteImage
);

module.exports = router;