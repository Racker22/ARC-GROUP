const prisma = require("./lib/prisma");

async function test() {
  try {
    const users = await prisma.user.findMany();
    console.log("Database Connected");
    console.log(users);
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

test();