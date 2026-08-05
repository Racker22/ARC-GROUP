const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");

const {
  getCustomers,
  getCustomer,
  getCustomerTimeline
} = require("../controllers/customerController");

router.get("/", auth, getCustomers);

router.get("/:id", auth, getCustomer);

router.get("/:id/timeline", auth, getCustomerTimeline);

module.exports = router;