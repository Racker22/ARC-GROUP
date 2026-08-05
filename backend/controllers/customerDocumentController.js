const prisma = require("../lib/prisma");
const cloudinary = require("../lib/cloudinary");
const streamifier = require("streamifier");

// Upload buffer to Cloudinary
const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
};

exports.uploadDocument = async (req, res) => {
  try {
    const { title, type, leadId } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file.",
      });
    }

    const uploadResult = await uploadToCloudinary(
      req.file.buffer,
      "arc-group/customer-documents"
    );

    const document = await prisma.customerDocument.create({
    data: {
        title,
        documentType: type,
        fileUrl: uploadResult.secure_url,
        publicId: uploadResult.public_id,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        leadId: Number(leadId),
    },
    });

    res.status(201).json(document);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message,
    });
  }
};

// Get All Documents of a Customer
exports.getCustomerDocuments = async (req, res) => {
  try {
    const documents = await prisma.customerDocument.findMany({
      where: {
        leadId: Number(req.params.leadId),
      },
      orderBy: {
        uploadedAt: "desc",
      },
    });

    res.json(documents);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};

// Get Single Document
exports.getDocument = async (req, res) => {
  try {

    const document = await prisma.customerDocument.findUnique({
      where: {
        id: Number(req.params.id),
      },
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    res.json(document);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};

// Delete Document
exports.deleteDocument = async (req, res) => {
  try {

    const document = await prisma.customerDocument.findUnique({
      where: {
        id: Number(req.params.id),
      },
    });

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(
      document.publicId,
      {
        resource_type: "auto",
      }
    );

    // Delete from Database
    await prisma.customerDocument.delete({
      where: {
        id: document.id,
      },
    });

    res.json({
      success: true,
      message: "Document deleted successfully",
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};