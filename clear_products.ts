
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
    try {
        console.log("Deleting responsibilities...");
        await db.productResponsibility.deleteMany({});
        console.log("Deleting products...");
        await db.product.deleteMany({});
        console.log("All products deleted successfully.");
    } catch (e) {
        console.error(e);
    } finally {
        await db.$disconnect();
    }
}

main();
