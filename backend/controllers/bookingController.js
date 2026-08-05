const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");
const generateBookingNumber = require("../utils/bookingNumber");

// Create Booking
exports.createBooking = async (req, res) => {
  try {
    const {
      leadId,
      projectId,
      bookingAmount,
      agreementValue,
      unitNumber,
      floor,
      wing,
      remarks,
    } = req.body;

    if (
      !leadId ||
      !projectId ||
      !bookingAmount ||
      !agreementValue ||
      !unitNumber
    ) {
      return res.status(400).json({
        message:
          "Lead, Project, Unit Number, Booking Amount and Agreement Value are required.",
      });
    }

    const bookingNumber = await generateBookingNumber(prisma);

    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        leadId: Number(leadId),
        projectId: Number(projectId),
        bookingAmount: BigInt(bookingAmount),
        agreementValue: BigInt(agreementValue),
        unitNumber,
        floor,
        wing,
        remarks,
      },
      include: {
        lead: true,
        project: true,
        payments: true,
      },
    });

    res.status(201).json(serialize(booking));
  } catch (error) {
    console.error("BOOKING CREATE ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Get All Bookings
exports.getBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        lead: true,
        project: true,
        payments: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(serialize(bookings));
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Get One Booking
exports.getBooking = async (req, res) => {
  try {

    const booking = await prisma.booking.findUnique({

      where: {
        id: Number(req.params.id)
      },

      include: {

        lead: true,

        project: true,

        payments: {
          orderBy: {
            paymentDate: "desc"
          }
        }

      }

    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    res.json(serialize(booking));

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message
    });

  }
};

// Update Booking
exports.updateBooking = async (req, res) => {
  try {
    const booking = await prisma.booking.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        bookingAmount: req.body.bookingAmount
          ? BigInt(req.body.bookingAmount)
          : undefined,

        agreementValue: req.body.agreementValue
          ? BigInt(req.body.agreementValue)
          : undefined,

        bookingStatus: req.body.bookingStatus,

        unitNumber: req.body.unitNumber,

        floor: req.body.floor,

        wing: req.body.wing,

        remarks: req.body.remarks,
      },
    });

    res.json(serialize(booking));
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Booking
exports.deleteBooking = async (req, res) => {
  try {
    await prisma.booking.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.json({
      success: true,
      message: "Booking deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};