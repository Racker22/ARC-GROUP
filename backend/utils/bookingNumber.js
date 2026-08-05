module.exports = async function generateBookingNumber(prisma) {
  const today = new Date();

  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");

  const prefix = `BK-${yyyy}${mm}${dd}`;

  const count = await prisma.booking.count();

  return `${prefix}-${String(count + 1).padStart(4, "0")}`;
};