const { PrismaClient } = require("./node_modules/@prisma/client");
const prisma = new PrismaClient();
(async () => {
  try {
    const count = await prisma.user.count();
    console.log("Users table accessible, count:", count);
    await prisma.$disconnect();
    process.exit(0);
  } catch(e) {
    console.error("Error:", e.message);
    process.exit(1);
  }
})();