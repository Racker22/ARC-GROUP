const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  getProjectBySlug,
  deleteProject
} = require("../controllers/projectController");

// Public
router.get("/", getProjects);

// Admin
router.post("/", auth, createProject);

router.put("/:id", auth, updateProject);

router.get("/slug/:slug",getProjectBySlug);

router.get("/:id", getProjectById);

router.delete("/:id", auth, deleteProject);

module.exports = router;