const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");

const {
  generateReceipt
} = require("../controllers/paymentReceiptController");

const {
  createPayment,
  getPayments,
  getPayment,
  updatePayment,
  deletePayment
} = require("../controllers/paymentController");

router.post("/", auth, createPayment);

router.get("/", auth, getPayments);

router.get("/:id", auth, getPayment);

router.put("/:id", auth, updatePayment);

router.delete("/:id", auth, deletePayment);

router.get("/:id/receipt", auth, generateReceipt);

module.exports = router;