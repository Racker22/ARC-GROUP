const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// ===========================================
// Create Floor
// ===========================================

exports.createFloor = async (req, res) => {
  try {
    const {
      floorNumber,
      name,
      towerId,
    } = req.body;

    if (floorNumber === undefined || !towerId) {
      return res.status(400).json({
        message: "Floor number and Tower are required.",
      });
    }

    // Check Tower Exists
    const tower = await prisma.tower.findUnique({
      where: {
        id: Number(towerId),
      },
    });

    if (!tower) {
      return res.status(404).json({
        message: "Tower not found.",
      });
    }

    // Duplicate Floor Check
    const existingFloor = await prisma.floor.findFirst({
      where: {
        floorNumber: Number(floorNumber),
        towerId: Number(towerId),
      },
    });

    if (existingFloor) {
      return res.status(409).json({
        message: "Floor already exists in this tower.",
      });
    }

    const floor = await prisma.floor.create({
      data: {
        floorNumber: Number(floorNumber),
        name,
        towerId: Number(towerId),
      },
      include: {
        tower: true,
      },
    });

    res.status(201).json(
      serialize({
        message: "Floor created successfully.",
        floor,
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
// Get All Floors
// ===========================================

exports.getFloors = async (req, res) => {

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
          tower: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },

      ],

    };

    const [floors, total] = await Promise.all([

      prisma.floor.findMany({

        where,

        skip,

        take: limit,

        orderBy: {

          floorNumber: "asc",

        },

        include: {

          tower: {

            include: {

              project: true,

            },

          },

          units: true,

        },

      }),

      prisma.floor.count({

        where,

      }),

    ]);

    const data = floors.map((floor) => ({

      ...floor,

      totalUnits: floor.units.length,

      availableUnits: floor.units.filter(

        (u) => u.status === "AVAILABLE"

      ).length,

      bookedUnits: floor.units.filter(

        (u) => u.status === "BOOKED"

      ).length,

      blockedUnits: floor.units.filter(

        (u) => u.status === "BLOCKED"

      ).length,

      soldUnits: floor.units.filter(

        (u) => u.status === "SOLD"

      ).length,

    }));

    res.json(

      serialize({

        page,

        limit,

        total,

        pages: Math.ceil(total / limit),

        floors: data,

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
// Get Single Floor
// ===========================================

exports.getFloor = async (req, res) => {

  try {

    const floor = await prisma.floor.findUnique({

      where: {

        id: Number(req.params.id),

      },

      include: {

        tower: {

          include: {

            project: true,

          },

        },

        units: {

          orderBy: {

            unitNumber: "asc",

          },

        },

      },

    });

    if (!floor) {

      return res.status(404).json({

        message: "Floor not found.",

      });

    }

    res.json(

      serialize(floor)

    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};

// ===========================================
// Update Floor
// ===========================================

exports.updateFloor = async (req, res) => {

  try {

    const {

      floorNumber,

      name,

    } = req.body;

    const floor = await prisma.floor.update({

      where: {

        id: Number(req.params.id),

      },

      data: {

        floorNumber: Number(floorNumber),

        name,

      },

      include: {

        tower: true,

      },

    });

    res.json(

      serialize({

        message: "Floor updated successfully.",

        floor,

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
// Delete Floor
// ===========================================

exports.deleteFloor = async (req, res) => {

  try {

    const floor = await prisma.floor.findUnique({

      where: {

        id: Number(req.params.id),

      },

      include: {

        units: true,

      },

    });

    if (!floor) {

      return res.status(404).json({

        message: "Floor not found.",

      });

    }

    if (floor.units.length > 0) {

      return res.status(400).json({

        message:
          "Cannot delete floor. Units exist on this floor.",

      });

    }

    await prisma.floor.delete({

      where: {

        id: Number(req.params.id),

      },

    });

    res.json({

      message: "Floor deleted successfully.",

    });

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};