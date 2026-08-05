const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");
const cloudinary = require("../lib/cloudinary");
const streamifier = require("streamifier");

const uploadToCloudinary = (buffer, folder) => {

  return new Promise((resolve, reject) => {

    const stream = cloudinary.uploader.upload_stream(

      {
        folder,
      },

      (error, result) => {

        if (error) return reject(error);

        resolve(result);

      }

    );

    streamifier.createReadStream(buffer).pipe(stream);

  });

};

// ============================================
// Upload Images
// ============================================

exports.uploadImages = async (req, res) => {

  try {

    const { unitId } = req.body;

    if (!unitId) {
      return res.status(400).json({
        message: "Unit ID is required.",
      });
    }

    const unit = await prisma.unit.findUnique({
      where: {
        id: Number(unitId),
      },
    });

    if (!unit) {
      return res.status(404).json({
        message: "Unit not found.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "Please upload image(s).",
      });
    }

    const images = [];

    for (const file of req.files) {

      const uploaded = await uploadToCloudinary(

        file.buffer,

        "arc-group/unit-images"

      );

      const image = await prisma.unitImage.create({

        data: {

          unitId: Number(unitId),

          imageUrl: uploaded.secure_url,

          publicId: uploaded.public_id,

          title: file.originalname,

        },

    });

    images.push(image);

    }

    res.status(201).json(

      serialize({

        success: true,

        message: "Images uploaded successfully.",

        images,

      })

    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};

// ============================================
// Get Images
// ============================================

exports.getImages = async (req, res) => {

  try {

    const unitId = Number(req.params.unitId);

    const images = await prisma.unitImage.findMany({

      where: {

        unitId,

      },

      orderBy: {

        id: "desc",

      },

    });

    res.json(

      serialize(images)

    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};

// ============================================
// Delete Image
// ============================================

exports.deleteImage = async (req, res) => {

  try {

    const id = Number(req.params.id);

    const image = await prisma.unitImage.findUnique({

      where: {

        id,

      },

    });

    if (!image) {

      return res.status(404).json({

        message: "Image not found.",

      });

    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(
      image.publicId
    );

    // Delete from Database
    await prisma.unitImage.delete({

      where: {

        id,

      },

    });

    res.json({

      success: true,

      message: "Image deleted successfully.",

    });

  } catch (err) {

    console.error(err);

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};