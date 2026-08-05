const PDFDocument = require("pdfkit");
const prisma = require("../lib/prisma");

exports.generateReceipt = async (req, res) => {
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

    const doc = new PDFDocument({
      margin: 50,
    });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Receipt-${payment.id}.pdf`
    );

    res.setHeader(
      "Content-Type",
      "application/pdf"
    );

    doc.pipe(res);

    // Title
    doc
      .fontSize(22)
      .text("ARC GROUP", {
        align: "center",
      });

    doc
      .fontSize(18)
      .text("PAYMENT RECEIPT", {
        align: "center",
      });

    doc.moveDown();

    doc.text(
      `Receipt No : RCPT-${payment.id}`
    );

    doc.text(
      `Payment Date : ${payment.paymentDate.toLocaleDateString()}`
    );

    doc.moveDown();

    doc.text(
      `Booking Number : ${payment.booking.bookingNumber}`
    );

    doc.text(
      `Customer : ${payment.booking.lead.name}`
    );

    doc.text(
      `Phone : ${payment.booking.lead.phone}`
    );

    doc.text(
      `Project : ${payment.booking.project.title}`
    );

    doc.text(
      `Unit : ${payment.booking.unitNumber}`
    );

    doc.moveDown();

    doc.text(
      `Payment Mode : ${payment.paymentMode}`
    );

    doc.text(
      `Transaction ID : ${
        payment.transactionId || "-"
      }`
    );

    doc.text(
      `Amount Received : ₹ ${Number(payment.amount).toLocaleString()}`
    );

    doc.moveDown(2);

    doc.text(
      "Received By : ARC GROUP"
    );

    doc.moveDown(3);

    doc.text(
      "________________________"
    );

    doc.text(
      "Authorized Signature"
    );

    doc.end();

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};