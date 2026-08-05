const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");

const {

  createFloor,
  getFloors,
  getFloor,
  updateFloor,
  deleteFloor,

} = require("../controllers/floorController");

router.post("/", auth, createFloor);

router.get("/", auth, getFloors);

router.get("/:id", auth, getFloor);

router.put("/:id", auth, updateFloor);

router.delete("/:id", auth, deleteFloor);

module.exports = router;