const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// ----------------------------------------------------
// Helper
// ----------------------------------------------------

const send = (res, data, status = 200) => {
  return res.status(status).json(serialize(data));
};

// ----------------------------------------------------
// Create Site Visit
// ----------------------------------------------------

exports.createSiteVisit = async (req, res) => {

  try {

    const {
      visitDate,
      visitTime,
      status,
      remarks,
      leadId,
      projectId
    } = req.body;

    // Validation

    if (!visitDate) {
      return res.status(400).json({
        message: "Visit Date is required"
      });
    }

    if (!visitTime) {
      return res.status(400).json({
        message: "Visit Time is required"
      });
    }

    if (!leadId) {
      return res.status(400).json({
        message: "Lead is required"
      });
    }

    if (!projectId) {
      return res.status(400).json({
        message: "Project is required"
      });
    }

    // Check Lead

    const lead = await prisma.lead.findUnique({
      where: {
        id: Number(leadId)
      }
    });

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    // Check Project

    const project = await prisma.project.findUnique({
      where: {
        id: Number(projectId)
      }
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const visit = await prisma.siteVisit.create({

      data: {

        visitDate: new Date(visitDate),

        visitTime,

        status: status || "Scheduled",

        remarks,

        leadId: Number(leadId),

        projectId: Number(projectId)

      },

      include: {

        lead: true,

        project: true

      }

    });

    send(res, visit, 201);

  } catch (error) {

    console.error("CREATE SITE VISIT ERROR:", error);

    res.status(500).json({
      message: error.message
    });

  }

};

// ----------------------------------------------------
// Get All Site Visits
// ----------------------------------------------------

exports.getSiteVisits = async (req, res) => {

  try {

    const visits = await prisma.siteVisit.findMany({

      include: {

        lead: true,

        project: true

      },

      orderBy: {

        visitDate: "asc"

      }

    });

    send(res, visits);

  } catch (error) {

    console.error("GET SITE VISITS ERROR:", error);

    res.status(500).json({
      message: error.message
    });

  }

};

// ----------------------------------------------------
// Get Single Site Visit
// ----------------------------------------------------

exports.getSiteVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.findUnique({

      where: {

        id: Number(req.params.id)

      },

      include: {

        lead: true,

        project: true

      }

    });

    if (!visit) {

      return res.status(404).json({

        message: "Site Visit not found"

      });

    }

    send(res, visit);

  } catch (error) {

    console.error("GET SITE VISIT ERROR:", error);

    res.status(500).json({

      message: error.message

    });

  }

};

// ----------------------------------------------------
// Update Site Visit
// ----------------------------------------------------

exports.updateSiteVisit = async (req, res) => {

  try {

    const id = Number(req.params.id);

    const visit = await prisma.siteVisit.update({

      where: {

        id

      },

      data: {

        visitDate: req.body.visitDate
          ? new Date(req.body.visitDate)
          : undefined,

        visitTime: req.body.visitTime,

        status: req.body.status,

        remarks: req.body.remarks

      },

      include: {

        lead: true,

        project: true

      }

    });

    send(res, visit);

  } catch (error) {

    console.error("UPDATE SITE VISIT ERROR:", error);

    res.status(500).json({

      message: error.message

    });

  }

};

// ----------------------------------------------------
// Delete Site Visit
// ----------------------------------------------------

exports.deleteSiteVisit = async (req, res) => {

  try {

    await prisma.siteVisit.delete({

      where: {

        id: Number(req.params.id)

      }

    });

    res.json({

      success: true,

      message: "Site Visit deleted successfully"

    });

  } catch (error) {

    console.error("DELETE SITE VISIT ERROR:", error);

    res.status(500).json({

      message: error.message

    });

  }

};

// ----------------------------------------------------
// Mark Completed
// ----------------------------------------------------

exports.completeVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.update({

      where: {

        id: Number(req.params.id)

      },

      data: {

        status: "Completed"

      },

      include: {

        lead: true,

        project: true

      }

    });

    send(res, visit);

  } catch (error) {

    console.error("COMPLETE VISIT ERROR:", error);

    res.status(500).json({

      message: error.message

    });

  }

};

// ----------------------------------------------------
// Mark Cancelled
// ----------------------------------------------------

exports.cancelVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.update({

      where: {

        id: Number(req.params.id)

      },

      data: {

        status: "Cancelled"

      },

      include: {

        lead: true,

        project: true

      }

    });

    send(res, visit);

  } catch (error) {

    console.error("CANCEL VISIT ERROR:", error);

    res.status(500).json({

      message: error.message

    });

  }

};