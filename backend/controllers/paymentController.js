const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// Create Payment
exports.createPayment = async (req, res) => {
  try {
    const payment = await prisma.payment.create({
      data: {
        amount: BigInt(req.body.amount),
        paymentDate: req.body.paymentDate
          ? new Date(req.body.paymentDate)
          : new Date(),
        paymentMode: req.body.paymentMode,
        transactionId: req.body.transactionId,
        remarks: req.body.remarks,
        bookingId: Number(req.body.bookingId),
      },
      include: {
        booking: true,
      },
    });

    res.status(201).json(serialize(payment));
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message,
    });
  }
};

// Get All Payments
exports.getPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        booking: {
          include: {
            lead: true,
            project: true,
          },
        },
      },
      orderBy: {
        paymentDate: "desc",
      },
    });

    res.json(serialize(payments));
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message,
    });
  }
};

// Get One Payment
exports.getPayment = async (req, res) => {
  try {
    const payment = await prisma.payment.findUnique({
      where: {
        id: Number(req.params.id),
      },
      include: {
        booking: {
          include: {
            lead: true,
            project: true,
          },
        },
      },
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    res.json(serialize(payment));
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Update Payment
exports.updatePayment = async (req, res) => {
  try {
    const payment = await prisma.payment.update({
      where: {
        id: Number(req.params.id),
      },
      data: {
        amount: BigInt(req.body.amount),
        paymentDate: new Date(req.body.paymentDate),
        paymentMode: req.body.paymentMode,
        transactionId: req.body.transactionId,
        remarks: req.body.remarks,
      },
    });

    res.json(serialize(payment));
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message,
    });
  }
};

// Delete Payment
exports.deletePayment = async (req, res) => {
  try {
    await prisma.payment.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.json({
      success: true,
      message: "Payment deleted successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: err.message,
    });
  }
};