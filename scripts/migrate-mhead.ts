
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting migration of M_HEAD to SALES_HEAD...");

  try {
    // raw SQL to bypass Prisma validation
    const result = await prisma.$executeRaw`UPDATE User SET role = 'SALES_HEAD' WHERE role = 'M_HEAD'`;
    console.log(`Successfully updated user roles.`);

  } catch (e) {
    console.error("Error during migration:", e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
