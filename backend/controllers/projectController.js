const prisma = require("../lib/prisma");
const slugify = require("slugify");
const serialize = require("../utils/bigIntSerializer");

// Helper
const send = (res, data, status = 200) => {
  return res.status(status).json(serialize(data));
};

// ==============================
// Create Project
// ==============================
exports.createProject = async (req, res) => {
  try {
    console.log("REQ BODY:", req.body);

    if (!req.body.title) {
      return res.status(400).json({
        message: "Project Title is required",
      });
    }

    if (!req.body.priceStarting) {
      return res.status(400).json({
        message: "Starting Price is required",
      });
    }

    if (!req.body.possessionDate) {
      return res.status(400).json({
        message: "Possession Date is required",
      });
    }

    const slug =
      slugify(req.body.title, {
        lower: true,
        strict: true,
      }) +
      "-" +
      Date.now();

    const project = await prisma.project.create({
      data: {
        title: req.body.title,
        slug,

        location: req.body.location,
        city: req.body.city,
        address: req.body.address,

        projectType: req.body.projectType,
        status: req.body.status,
        projectStatus: req.body.projectStatus,

        priceStarting: BigInt(req.body.priceStarting),

        launchDate: req.body.launchDate
          ? new Date(req.body.launchDate)
          : null,

        possessionDate: new Date(req.body.possessionDate),

        description: req.body.description,

        reraNumber: req.body.reraNumber,

        googleMapUrl: req.body.googleMapUrl,

        featuredImage: req.body.featuredImage,
      },
    });

    send(res, project, 201);

  } catch (error) {
    console.error("PROJECT ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// ==============================
// Get All Projects
// ==============================
exports.getProjects = async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        gallery: true,
        amenities: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    send(res, projects);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// ==============================
// Get Project By Slug
// ==============================
exports.getProjectBySlug = async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: {
        slug: req.params.slug,
      },

      include: {
        gallery: true,
        amenities: true,
      },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    send(res, project);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// ==============================
// Get Project By ID
// ==============================
exports.getProjectById = async (req, res) => {
  try {
    const project = await prisma.project.findUnique({
      where: {
        id: Number(req.params.id),
      },

      include: {
        gallery: true,
        amenities: true,
      },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    send(res, project);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// ==============================
// Update Project
// ==============================
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    const updateData = {};

    if (req.body.title)
      updateData.title = req.body.title;

    if (req.body.location)
      updateData.location = req.body.location;

    if (req.body.city)
      updateData.city = req.body.city;

    if (req.body.address)
      updateData.address = req.body.address;

    if (req.body.projectType)
      updateData.projectType = req.body.projectType;

    if (req.body.status)
      updateData.status = req.body.status;

    if (req.body.projectStatus)
      updateData.projectStatus = req.body.projectStatus;

    if (req.body.priceStarting)
      updateData.priceStarting = BigInt(req.body.priceStarting);

    if (req.body.launchDate)
      updateData.launchDate = new Date(req.body.launchDate);

    if (req.body.possessionDate)
      updateData.possessionDate = new Date(req.body.possessionDate);

    if (req.body.description)
      updateData.description = req.body.description;

    if (req.body.reraNumber)
      updateData.reraNumber = req.body.reraNumber;

    if (req.body.googleMapUrl)
      updateData.googleMapUrl = req.body.googleMapUrl;

    if (req.body.featuredImage)
      updateData.featuredImage = req.body.featuredImage;

    const project = await prisma.project.update({
      where: {
        id: Number(id),
      },

      data: updateData,
    });

    send(res, project);

  } catch (error) {
    console.error("UPDATE ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// ==============================
// Delete Project
// ==============================
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.$transaction([
      prisma.gallery.deleteMany({
        where: {
          projectId: Number(id),
        },
      }),

      prisma.amenity.deleteMany({
        where: {
          projectId: Number(id),
        },
      }),

      prisma.project.delete({
        where: {
          id: Number(id),
        },
      }),
    ]);

    res.json({
      success: true,
      message: "Project deleted successfully",
    });

  } catch (error) {
    console.error("DELETE ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};