
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("Checking User roles distribution...");

    try {
        // raw SQL to see exactly what is in the DB, bypassing Prisma validation
        const result = await prisma.$queryRaw`SELECT role, COUNT(*) as count FROM User GROUP BY role`;
        console.log("Current Roles in DB:", result);

    } catch (e) {
        console.error("Error checking roles:", e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
