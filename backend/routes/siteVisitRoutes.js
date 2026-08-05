const express = require("express");

const router = express.Router();

const auth = require("../middleware/auth");

const {

  createSiteVisit,

  getSiteVisits,

  getSiteVisit,

  updateSiteVisit,

  deleteSiteVisit,

  completeVisit,

  cancelVisit

} = require("../controllers/siteVisitController");


// Get All Site Visits
router.get("/", auth, getSiteVisits);

// Get Single Site Visit
router.get("/:id", auth, getSiteVisit);

// Create Site Visit
router.post("/", auth, createSiteVisit);

// Update Site Visit
router.put("/:id", auth, updateSiteVisit);

// Delete Site Visit
router.delete("/:id", auth, deleteSiteVisit);

// Mark Completed
router.put("/:id/complete", auth, completeVisit);

// Mark Cancelled
router.put("/:id/cancel", auth, cancelVisit);

module.exports = router;