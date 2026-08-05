const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// ===========================================
// Create Tower
// ===========================================

exports.createTower = async (req, res) => {
  try {
    const {
      name,
      description,
      totalFloors,
      projectId,
    } = req.body;

    if (!name || !projectId) {
      return res.status(400).json({
        message: "Tower name and Project are required.",
      });
    }

    // Check project exists
    const project = await prisma.project.findUnique({
      where: {
        id: Number(projectId),
      },
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    // Prevent duplicate tower names inside same project
    const existingTower = await prisma.tower.findFirst({
      where: {
        name,
        projectId: Number(projectId),
      },
    });

    if (existingTower) {
      return res.status(409).json({
        message: "Tower already exists in this project.",
      });
    }

    const tower = await prisma.tower.create({
      data: {
        name,
        description,
        totalFloors: totalFloors
          ? Number(totalFloors)
          : null,
        projectId: Number(projectId),
      },
    });

    res.status(201).json(
      serialize({
        message: "Tower created successfully.",
        tower,
      })
    );

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};

// ===========================================
// Get All Towers
// ===========================================

exports.getTowers = async (req, res) => {

  try {

    const page = Number(req.query.page) || 1;

    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const search = req.query.search || "";

    const where = {

      OR: [

        {

          name: {

            contains: search,

            mode: "insensitive",

          },

        },

        {

          project: {

            title: {

              contains: search,

              mode: "insensitive",

            },

          },

        },

      ],

    };

    const [towers, total] = await Promise.all([

      prisma.tower.findMany({

        where,

        skip,

        take: limit,

        orderBy: {

          createdAt: "desc",

        },

        include: {

          project: true,

          floors: {

            include: {

              units: true,

            },

          },

        },

      }),

      prisma.tower.count({

        where,

      }),

    ]);

    const data = towers.map((tower) => ({

      id: tower.id,

      name: tower.name,

      description: tower.description,

      totalFloors: tower.totalFloors,

      createdAt: tower.createdAt,

      project: tower.project,

      floorCount: tower.floors.length,

      totalUnits: tower.floors.reduce(

        (sum, floor) => sum + floor.units.length,

        0

      ),

    }));

    res.json(
      serialize({
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        towers: data,
      })
    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};

// ===========================================
// Get Single Tower
// ===========================================

exports.getTower = async (req, res) => {

  try {

    const tower = await prisma.tower.findUnique({

      where: {

        id: Number(req.params.id),

      },

      include: {

        project: true,

        floors: {

          include: {

            units: true,

          },

        },

      },

    });

    if (!tower) {

      return res.status(404).json({

        message: "Tower not found.",

      });

    }

    res.json(
      serialize(tower)
    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};

// ===========================================
// Update Tower
// ===========================================

exports.updateTower = async (req, res) => {

  try {

    const {

      name,

      description,

      totalFloors,

    } = req.body;

    const tower = await prisma.tower.update({

      where: {

        id: Number(req.params.id),

      },

      data: {

        name,

        description,

        totalFloors: totalFloors
          ? Number(totalFloors)
          : null,

      },

    });

    res.json(
      serialize({
        message: "Tower updated successfully.",
        tower,
      })
    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};

// ===========================================
// Delete Tower
// ===========================================

exports.deleteTower = async (req, res) => {

  try {

    const tower = await prisma.tower.findUnique({

      where: {

        id: Number(req.params.id),

      },

      include: {

        floors: {

          include: {

            units: true,

          },

        },

      },

    });

    if (!tower) {

      return res.status(404).json({

        message: "Tower not found.",

      });

    }

    const totalUnits = tower.floors.reduce(

      (sum, floor) => sum + floor.units.length,

      0

    );

    if (totalUnits > 0) {

      return res.status(400).json({

        message:
          "Cannot delete tower. Units exist inside this tower.",

      });

    }

    await prisma.tower.delete({

      where: {

        id: Number(req.params.id),

      },

    });

    res.json(
      serialize({
        message: "Tower deleted successfully.",
      })
    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};