const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

const {
  uploadDocument,
  getCustomerDocuments,
  getDocument,
  deleteDocument,
} = require("../controllers/customerDocumentController");

// Upload document
router.post(
  "/upload",
  auth,
  upload.single("file"),
  uploadDocument
);

// Get all documents of one customer
router.get(
  "/customer/:leadId",
  auth,
  getCustomerDocuments
);

// Get single document
router.get(
  "/:id",
  auth,
  getDocument
);

// Delete document
router.delete(
  "/:id",
  auth,
  deleteDocument
);

module.exports = router;