const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");

const {

  createTower,
  getTowers,
  getTower,
  updateTower,
  deleteTower,

} = require("../controllers/towerController");

// ===========================
// Create Tower
// ===========================

router.post(
  "/",
  auth,
  createTower
);

// ===========================
// Get All Towers
// ===========================

router.get(
  "/",
  auth,
  getTowers
);

// ===========================
// Get Single Tower
// ===========================

router.get(
  "/:id",
  auth,
  getTower
);

// ===========================
// Update Tower
// ===========================

router.put(
  "/:id",
  auth,
  updateTower
);

// ===========================
// Delete Tower
// ===========================

router.delete(
  "/:id",
  auth,
  deleteTower
);

module.exports = router;