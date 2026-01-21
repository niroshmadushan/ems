
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Checking for invalid roles...");
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, role: true }
    });
    console.log(`Found ${users.length} users.`);
    
    // Check for weird values
    const invalid = users.filter((u: any) => !u.role || u.role === "" || u.role === "M_HEAD");
    if (invalid.length > 0) {
        console.log("FOUND INVALID USERS:", invalid);
    } else {
        console.log("All user roles are valid.");
    }
  } catch (e) {
    console.error("Prisma Error (likely enum mismatch):", e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
