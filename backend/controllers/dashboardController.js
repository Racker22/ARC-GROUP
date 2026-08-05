const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

exports.getDashboard = async (req, res) => {
  try {

    // Basic Counts
    const [
      totalProjects,
      totalLeads,
      totalVisits,
      totalBookings
    ] = await Promise.all([
      prisma.project.count(),
      prisma.lead.count(),
      prisma.siteVisit.count(),
      prisma.booking.count()
    ]);

    // Total Revenue
    const paymentSum = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
    });

    const totalRevenue = Number(paymentSum._sum.amount || 0);

    // Total Agreement Value
    const agreementSum = await prisma.booking.aggregate({
      _sum: {
        agreementValue: true,
      },
    });

    const totalAgreement = Number(
      agreementSum._sum.agreementValue || 0
    );

    // Outstanding Balance
    const outstandingBalance =
      totalAgreement - totalRevenue;

    // Total Payments
    const totalPayments = await prisma.payment.count();

    // Recent Bookings
    const recentBookings = await prisma.booking.findMany({
      take: 5,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        lead: true,
        project: true,
      },
    });

    // Recent Payments
    const recentPayments = await prisma.payment.findMany({
      take: 5,
      orderBy: {
        paymentDate: "desc",
      },
      include: {
        booking: {
          include: {
            lead: true,
          },
        },
      },
    });

    // Monthly Revenue
    const payments = await prisma.payment.findMany({
      select: {
        amount: true,
        paymentDate: true,
      },
    });

    const monthlyRevenue = {};

    payments.forEach((payment) => {

      const month = new Date(payment.paymentDate)
        .toLocaleString("default", {
          month: "short",
        });

      monthlyRevenue[month] =
        (monthlyRevenue[month] || 0) +
        Number(payment.amount);

    });

    // Monthly Bookings
    const bookings = await prisma.booking.findMany({
      select: {
        bookingDate: true,
      },
    });

    const monthlyBookings = {};

    bookings.forEach((booking) => {

      const month = new Date(booking.bookingDate)
        .toLocaleString("default", {
          month: "short",
        });

      monthlyBookings[month] =
        (monthlyBookings[month] || 0) + 1;

    });

    // ===============================
    // Today's Follow-ups
    // ===============================

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const todaysFollowUps = await prisma.lead.findMany({

      where: {

        followUpDate: {

          gte: today,
          lt: tomorrow,

        },

      },

      include: {

        project: true,

      },

      orderBy: {

        followUpDate: "asc",

      },

      take: 5,

    });

    // ====================================
    // Sales Funnel
    // ====================================

    const leadStatusCounts = await prisma.lead.groupBy({

      by: ["status"],

      _count: {
        status: true,
      },

    });

    const salesFunnel = {

      NEW: 0,

      CONTACTED: 0,

      SITE_VISIT: 0,

      BOOKED: 0,

      COMPLETED: 0,

    };

    leadStatusCounts.forEach((item) => {

      salesFunnel[item.status] = item._count.status;

    });

    // ===============================
    // Lead Sources Analytics
    // ===============================

    const leadSources = await prisma.lead.groupBy({

      by: ["source"],

      _count: {

        source: true,

      },

    });

    // ======================================
    // Project Performance
    // ======================================

    const projectPerformance = await prisma.project.findMany({

      include: {

        leads: true,

        bookings: {

          include: {

            payments: true,

          },

        },

      },

    });

    const performance = projectPerformance.map((project) => {

      const totalRevenue = project.bookings.reduce((sum, booking) => {

        const bookingRevenue = booking.payments.reduce(

          (paymentSum, payment) => paymentSum + Number(payment.amount),

          0

        );

        return sum + bookingRevenue;

      }, 0);

      return {

        id: project.id,

        title: project.title,

        leads: project.leads.length,

        bookings: project.bookings.length,

        revenue: totalRevenue,

        conversion:

          project.leads.length === 0

            ? 0

            : (

                (project.bookings.length /

                  project.leads.length) *

                100

              ).toFixed(1),

      };

    });

    res.json(

      serialize({

        totalProjects,
        totalLeads,
        totalVisits,
        totalBookings,
        totalPayments,

        totalRevenue,
        totalAgreement,
        outstandingBalance,

        monthlyRevenue,
        monthlyBookings,

        recentBookings,
        recentPayments,

        todaysFollowUps,

        salesFunnel,

        leadSources,

        performance,

      })

    );

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};