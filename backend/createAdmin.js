const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  const email = "admin@arcgroup.com";

  // Check if admin already exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    console.log("✅ Admin already exists.");
    return;
  }

  const hashedPassword = await bcrypt.hash("Admin@123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Administrator",
      email: email,
      password: hashedPassword,
      role: "admin",
    },
  });

  console.log("🎉 Admin created successfully!");
  console.log("--------------------------------");
  console.log("Email    :", email);
  console.log("Password :", "Admin@123");
  console.log("User ID  :", admin.id);
}

main()
  .catch((err) => {
    console.error(err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });