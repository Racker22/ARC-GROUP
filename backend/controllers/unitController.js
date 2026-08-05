const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// ============================================
// Create Unit (Enterprise Version)
// ============================================

exports.createUnit = async (req, res) => {

  try {

    const {

      unitNumber,
      unitCode,
      configuration,
      unitType,

      carpetArea,
      builtupArea,
      saleableArea,
      terraceArea,

      floorId,

      facing,
      balcony,
      bathroom,

      parkingType,
      parkingCount,

      price,
      plc,
      gst,
      maintenance,
      stampDuty,
      registration,
      otherCharges,

      possessionDate,
      remarks,

    } = req.body;

    // -------------------------
    // Required Validation
    // -------------------------

    if (
      !unitNumber ||
      !configuration ||
      !floorId ||
      !carpetArea ||
      !price
    ) {

      return res.status(400).json({

        message:
          "Unit Number, Configuration, Floor, Carpet Area and Price are required."

      });

    }

    if (Number(carpetArea) <= 0) {

      return res.status(400).json({

        message: "Carpet Area must be greater than zero."

      });

    }

    if (Number(price) <= 0) {

      return res.status(400).json({

        message: "Price must be greater than zero."

      });

    }

    // -------------------------
    // Floor Validation
    // -------------------------

    const floor = await prisma.floor.findUnique({

      where: {

        id: Number(floorId),

      },

    });

    if (!floor) {

      return res.status(404).json({

        message: "Floor not found."

      });

    }

    // -------------------------
    // Duplicate Check
    // -------------------------

    const duplicate = await prisma.unit.findUnique({

      where: {

        unitNumber,

      },

    });

    if (duplicate) {

      return res.status(409).json({

        message: "Unit Number already exists."

      });

    }

    // -------------------------
    // Transaction
    // -------------------------

    const result = await prisma.$transaction(

      async (tx) => {

        const unit = await tx.unit.create({

          data: {

            unitNumber,

            unitCode,

            configuration,

            unitType,

            carpetArea: Number(carpetArea),

            builtupArea: builtupArea
              ? Number(builtupArea)
              : null,

            saleableArea: saleableArea
              ? Number(saleableArea)
              : null,

            terraceArea: terraceArea
              ? Number(terraceArea)
              : null,

            floorId: Number(floorId),

            facing,

            balcony: balcony
              ? Number(balcony)
              : null,

            bathroom: bathroom
              ? Number(bathroom)
              : null,

            parkingType,

            parkingCount: parkingCount
              ? Number(parkingCount)
              : 0,

            price: BigInt(price),

            plc: plc
              ? BigInt(plc)
              : null,

            gst: gst
              ? BigInt(gst)
              : null,

            maintenance: maintenance
              ? BigInt(maintenance)
              : null,

            stampDuty: stampDuty
              ? BigInt(stampDuty)
              : null,

            registration: registration
              ? BigInt(registration)
              : null,

            otherCharges: otherCharges
              ? BigInt(otherCharges)
              : null,

            possessionDate: possessionDate
              ? new Date(possessionDate)
              : null,

            remarks,

            status: "AVAILABLE",

            isActive: true,

            createdBy: req.user?.id ?? null,

            updatedBy: req.user?.id ?? null,

          },

          include: {

            floor: {

              include: {

                tower: {

                  include: {

                    project: true,

                  },

                },

              },

            },

          },

        });

        await tx.priceHistory.create({

          data: {

            unitId: unit.id,

            oldPrice: BigInt(0),

            newPrice: BigInt(price),

            remarks: "Initial Price",

          },

        });

        return unit;

      }

    );

    res.status(201).json(

      serialize({

        success: true,

        message: "Unit created successfully.",

        unit: result,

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

// ============================================
// Get All Units
// ============================================

exports.getUnits = async (req, res) => {

  try {

    const page = Number(req.query.page) || 1;

    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const {
      search,
      projectId,
      towerId,
      floorId,
      status,
      configuration,
    } = req.query;

    const where = {
      isActive: true,
    };

    // Search
    if (search) {

      where.OR = [

        {
          unitNumber: {
            contains: search,
            mode: "insensitive",
          },
        },

        {
          configuration: {
            contains: search,
            mode: "insensitive",
          },
        },

        {
          facing: {
            contains: search,
            mode: "insensitive",
          },
        },

      ];

    }

    // Filters

    if (status) {

      where.status = status;

    }

    if (configuration) {

      where.configuration = configuration;

    }

    if (floorId) {

      where.floorId = Number(floorId);

    }

    if (towerId) {

      where.floor = {

        towerId: Number(towerId),

      };

    }

    if (projectId) {

      where.floor = {

        tower: {

          projectId: Number(projectId),

        },

      };

    }

    const [units, total] = await Promise.all([

      prisma.unit.findMany({

        where,

        skip,

        take: limit,

        orderBy: {

          unitNumber: "asc",

        },

        include: {

          floor: {

            include: {

              tower: {

                include: {

                  project: true,

                },

              },

            },

          },

          booking: true,

          images: true,

        },

      }),

      prisma.unit.count({

        where,

      }),

    ]);

    // Inventory Statistics

    const stats = await prisma.unit.groupBy({

      by: ["status"],

      _count: {

        id: true,

      },

      where: {

        isActive: true,

      },

    });

    res.json(

      serialize({

        page,

        limit,

        total,

        totalPages: Math.ceil(total / limit),

        statistics: stats,

        units,

      })

    );

  } catch (err) {

    console.error(err);

    res.status(500).json({

      message: err.message,

    });

  }

};

// ============================================
// Get Single Unit
// ============================================

exports.getUnit = async (req, res) => {

  try {

    const id = Number(req.params.id);

    const unit = await prisma.unit.findUnique({

      where: {
        id,
      },

      include: {

        floor: {

          include: {

            tower: {

              include: {

                project: true,

              },

            },

          },

        },

        // Unit Images
        images: {

          orderBy: {

            id: "desc",

          },

        },

        // Booking Details
        booking: {

          include: {

            lead: true,

            payments: {

              orderBy: {

                paymentDate: "desc",

              },

            },

          },

        },

        // Price History
        priceHistory: {

          orderBy: {

            changedAt: "desc",

          },

        },

      },

    });

    if (!unit) {

      return res.status(404).json({

        message: "Unit not found.",

      });

    }

    res.json(

      serialize({

        success: true,

        unit,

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

// ============================================
// Update Unit
// ============================================

exports.updateUnit = async (req, res) => {

  try {

    const id = Number(req.params.id);

    const {

      unitNumber,
      unitCode,
      configuration,
      unitType,

      carpetArea,
      builtupArea,
      saleableArea,
      terraceArea,

      floorId,

      facing,
      balcony,
      bathroom,

      parkingType,
      parkingCount,

      price,
      plc,
      gst,
      maintenance,
      stampDuty,
      registration,
      otherCharges,

      status,

      possessionDate,

      remarks,

    } = req.body;

    // -------------------------
    // Check Unit Exists
    // -------------------------

    const existingUnit = await prisma.unit.findUnique({

      where: {
        id,
      },

    });

    if (!existingUnit) {

      return res.status(404).json({

        message: "Unit not found.",

      });

    }

    // -------------------------
    // Floor Validation
    // -------------------------

    if (floorId) {

      const floor = await prisma.floor.findUnique({

        where: {
          id: Number(floorId),
        },

      });

      if (!floor) {

        return res.status(404).json({

          message: "Floor not found.",

        });

      }

    }

    // -------------------------
    // Duplicate Unit Number
    // -------------------------

    if (unitNumber && unitNumber !== existingUnit.unitNumber) {

      const duplicate = await prisma.unit.findUnique({

        where: {
          unitNumber,
        },

      });

      if (duplicate) {

        return res.status(409).json({

          message: "Unit Number already exists.",

        });

      }

    }

    // -------------------------
    // Transaction
    // -------------------------

    const updatedUnit = await prisma.$transaction(

      async (tx) => {

        const unit = await tx.unit.update({

          where: {

            id,

          },

          data: {

            unitNumber,
            unitCode,

            configuration,
            unitType,

            carpetArea:
              carpetArea !== undefined
                ? Number(carpetArea)
                : undefined,

            builtupArea:
              builtupArea !== undefined
                ? Number(builtupArea)
                : undefined,

            saleableArea:
              saleableArea !== undefined
                ? Number(saleableArea)
                : undefined,

            terraceArea:
              terraceArea !== undefined
                ? Number(terraceArea)
                : undefined,

            floorId:
              floorId !== undefined
                ? Number(floorId)
                : undefined,

            facing,

            balcony:
              balcony !== undefined
                ? Number(balcony)
                : undefined,

            bathroom:
              bathroom !== undefined
                ? Number(bathroom)
                : undefined,

            parkingType,

            parkingCount:
              parkingCount !== undefined
                ? Number(parkingCount)
                : undefined,

            price:
              price !== undefined
                ? BigInt(price)
                : undefined,

            plc:
              plc !== undefined
                ? BigInt(plc)
                : undefined,

            gst:
              gst !== undefined
                ? BigInt(gst)
                : undefined,

            maintenance:
              maintenance !== undefined
                ? BigInt(maintenance)
                : undefined,

            stampDuty:
              stampDuty !== undefined
                ? BigInt(stampDuty)
                : undefined,

            registration:
              registration !== undefined
                ? BigInt(registration)
                : undefined,

            otherCharges:
              otherCharges !== undefined
                ? BigInt(otherCharges)
                : undefined,

            status,

            possessionDate:
              possessionDate
                ? new Date(possessionDate)
                : undefined,

            remarks,

            updatedBy: req.user.id,

          },

          include: {

            floor: {

              include: {

                tower: {

                  include: {

                    project: true,

                  },

                },

              },

            },

            booking: true,

            images: true,

            priceHistory: {

              orderBy: {

                changedAt: "desc",

              },

            },

          },

        });

        // -------------------------
        // Price History
        // -------------------------

        if (

          price !== undefined &&

          BigInt(price) !== existingUnit.price

        ) {

          await tx.priceHistory.create({

            data: {

              unitId: id,

              oldPrice: existingUnit.price,

              newPrice: BigInt(price),

              remarks: "Price Updated",

            },

          });

        }

        return unit;

      }

    );

    res.json(

      serialize({

        success: true,

        message: "Unit updated successfully.",

        unit: updatedUnit,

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

// ============================================
// Delete Unit (Soft Delete)
// ============================================

exports.deleteUnit = async (req, res) => {

  try {

    const id = Number(req.params.id);

    const unit = await prisma.unit.findUnique({

      where: {
        id,
      },

    });

    if (!unit) {

      return res.status(404).json({

        message: "Unit not found.",

      });

    }

    await prisma.unit.update({

      where: {

        id,

      },

      data: {

        isActive: false,

        updatedBy: req.user.id,

      },

    });

    res.json({

      success: true,

      message: "Unit deleted successfully.",

    });

  } catch (err) {

    console.error(err);

    res.status(500).json({

      success: false,

      message: err.message,

    });

  }

};