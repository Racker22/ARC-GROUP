const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// ============================================
// Inventory Tree
// Project -> Tower -> Floor -> Unit
// ============================================

exports.getInventory = async (req, res) => {

  try {

    const projects = await prisma.project.findMany({

      where: {
        // Uncomment if you have isActive
        // isActive: true,
      },

      orderBy: {
        title: "asc",
      },

      include: {

        towers: {

          orderBy: {
            name: "asc",
          },

          include: {

            floors: {

              orderBy: {
                floorNumber: "asc",
              },

              include: {

                units: {

                  where: {

                    isActive: true,

                  },

                  orderBy: {

                    unitNumber: "asc",

                  },

                  select: {

                    id: true,

                    unitNumber: true,

                    configuration: true,

                    carpetArea: true,

                    price: true,

                    status: true,

                  },

                },

              },

            },

          },

        },

      },

    });

    res.json(

      serialize({

        success: true,

        inventory: projects,

      })

    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};