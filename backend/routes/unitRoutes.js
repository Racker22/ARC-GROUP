const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");

const {
  createUnit,
  getUnits,
  getUnit,
  updateUnit,
  deleteUnit,
} = require("../controllers/unitController");

router.post("/", auth, createUnit);

router.get("/", auth, getUnits);

router.get("/:id", auth, getUnit);

router.put("/:id", auth, updateUnit);

router.delete("/:id", auth, deleteUnit);

module.exports = router;