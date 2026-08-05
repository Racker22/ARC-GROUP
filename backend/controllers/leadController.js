const prisma = require("../lib/prisma");
const { send, error } = require("../utils/response");

// Create Lead
exports.createLead = async (req, res) => {

  try {

    const {
      name,
      phone,
      email,
      budget,
      configuration,
      source,
      status,
      assignedTo,
      followUpDate,
      notes,
      projectId,
    } = req.body;

    const validStatuses = [
      "NEW",
      "CONTACTED",
      "SITE_VISIT",
      "NEGOTIATION",
      "BOOKED",
      "LOST",
    ];

    const validSources = [
      "WEBSITE",
      "FACEBOOK",
      "GOOGLE",
      "INSTAGRAM",
      "MAGICBRICKS",
      "NOBROKER",
      "ACRES99",
      "HOARDING",
      "WALKIN",
      "REFERENCE",
      "OTHER",
    ];

    if (!name || !phone || !projectId) {

      return error(
        res,
        "Name, Phone and Project are required",
        400
      );

    }

    if (status && !validStatuses.includes(status)) {
      return error(res, "Invalid lead status", 400);
    }

    if (source && !validSources.includes(source)) {
      return error(res, "Invalid lead source", 400);
    }

    if (followUpDate && isNaN(new Date(followUpDate).valueOf())) {
      return error(res, "Invalid follow up date", 400);
    }

    const lead = await prisma.lead.create({

      data: {

        name,

        phone,

        email,

        budget,

        configuration,

        source,

        status,

        assignedToId: assignedTo ? Number(assignedTo) : undefined,

        followUpDate: followUpDate
          ? new Date(followUpDate)
          : null,

        notes,

        projectId: Number(projectId),

      },

      include: {
        project: true,
      },

    });

    send(res, lead, 201);

  } catch (err) {

    console.error(err);

    error(res, err.message);

  }

};

// Get All Leads
exports.getLeads = async (req, res) => {

  try {

    const leads = await prisma.lead.findMany({

      include: {

        project: true,

      },

      orderBy: {

        createdAt: "desc",

      },

    });

    send(res, leads);

  } catch (err) {

    console.error(err);

    error(res, err.message);

  }

};

// Get Single Lead
exports.getLead = async (req, res) => {

  try {

    const lead = await prisma.lead.findUnique({

      where: {

        id: Number(req.params.id),

      },

      include: {

        project: true,

      },

    });

    if (!lead) {

      return error(
        res,
        "Lead not found",
        404
      );

    }

    send(res, lead);

  } catch (err) {

    console.error(err);

    error(res, err.message);

  }

};

// Update Lead
exports.updateLead = async (req, res) => {

  try {

    const validStatuses = [
      "NEW",
      "CONTACTED",
      "SITE_VISIT",
      "NEGOTIATION",
      "BOOKED",
      "LOST",
    ];

    if (req.body.status && !validStatuses.includes(req.body.status)) {
      return error(res, "Invalid lead status", 400);
    }

    if (
      req.body.followUpDate &&
      req.body.followUpDate !== "" &&
      isNaN(new Date(req.body.followUpDate).valueOf())
    ) {
      return error(res, "Invalid follow up date", 400);
    }

    const lead = await prisma.lead.update({

      where: {

        id: Number(req.params.id),

      },

      data: {

        ...req.body,

        assignedToId:
          req.body.assignedTo && req.body.assignedTo !== ""
            ? Number(req.body.assignedTo)
            : undefined,

        projectId:
          req.body.projectId && req.body.projectId !== ""
            ? Number(req.body.projectId)
            : undefined,

        followUpDate:
          req.body.followUpDate === ""
            ? null
            : req.body.followUpDate
            ? new Date(req.body.followUpDate)
            : undefined,

      },

      include: {

        project: true,

      },

    });

    send(res, lead);

  } catch (err) {

    console.error(err);

    error(res, err.message);

  }

};

// Delete Lead
exports.deleteLead = async (req, res) => {

  try {

    await prisma.lead.delete({

      where: {

        id: Number(req.params.id),

      },

    });

    res.json({

      success: true,

      message: "Lead deleted successfully",

    });

  } catch (err) {

    console.error(err);

    error(res, err.message);

  }

};