const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// Get all customers
exports.getCustomers = async (req, res) => {
  try {
    const customers = await prisma.lead.findMany({
      include: {
        project: true,
        bookings: {
          include: {
            payments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const result = customers.map((customer) => {
      const totalAgreement = customer.bookings.reduce(
        (sum, booking) => sum + Number(booking.agreementValue),
        0
      );

      const totalPaid = customer.bookings.reduce((sum, booking) => {
        return (
          sum +
          booking.payments.reduce(
            (paymentSum, payment) =>
              paymentSum + Number(payment.amount),
            0
          )
        );
      }, 0);

      return {
        ...serialize(customer),
        totalAgreement,
        totalPaid,
        balance: totalAgreement - totalPaid,
      };
    });

    res.json(result);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};

// Get single customer
exports.getCustomer = async (req, res) => {

  try {

    const customer = await prisma.lead.findUnique({

      where: {
        id: Number(req.params.id),
      },

      include: {

        project: true,

        siteVisits: true,

        bookings: {

          include: {

            payments: true,

          },

        },

      },

    });

    if (!customer) {

      return res.status(404).json({
        message: "Customer not found",
      });

    }

    const totalAgreement = customer.bookings.reduce(
      (sum, booking) =>
        sum + Number(booking.agreementValue),
      0
    );

    const totalPaid = customer.bookings.reduce((sum, booking) => {
      return (
        sum +
        booking.payments.reduce(
          (paymentSum, payment) =>
            paymentSum + Number(payment.amount),
          0
        )
      );
    }, 0);

    res.json({

      ...serialize(customer),

      totalAgreement,

      totalPaid,

      balance: totalAgreement - totalPaid,

    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }

};

// ======================================
// Customer Timeline
// ======================================

exports.getCustomerTimeline = async (req, res) => {
  try {

    const customer = await prisma.lead.findUnique({

      where: {
        id: Number(req.params.id),
      },

      include: {

        siteVisits: true,

        bookings: {

          include: {
            payments: true,
          },

        },

      },

    });

    if (!customer) {

      return res.status(404).json({
        message: "Customer not found",
      });

    }

    const timeline = [];

    // Lead Created

    timeline.push({

      type: "lead",

      title: "Lead Created",

      subtitle: customer.name,

      color: "blue",

      icon: "👤",

      date: customer.createdAt,

    });

    // Site Visits

    customer.siteVisits.forEach((visit) => {

      timeline.push({

        type: "visit",

        title: "Site Visit",

        subtitle: visit.status,

        icon: "📅",

        color: "yellow",

        date: visit.visitDate,

      });

    });

    // Bookings

    customer.bookings.forEach((booking) => {

      timeline.push({

        type: "booking",

        title: "Booking Confirmed",

        subtitle: booking.bookingNumber,

        amount: Number(booking.agreementValue),

        icon: "🏠",

        color: "green",

        date: booking.bookingDate,

      });

      // Payments

      booking.payments.forEach((payment) => {

        timeline.push({

          type: "payment",

          title: "Payment Received",

          subtitle: booking.bookingNumber,

          amount: Number(payment.amount),

          paymentMode: payment.paymentMode,

          transactionId: payment.transactionId,

          paymentId: payment.id,

          icon: "💰",

          color: "emerald",

          date: payment.paymentDate,

        });

      });

    });

    // Sort Latest First

    timeline.sort(
      (a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    res.json(timeline);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }

};