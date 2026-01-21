import { db } from "../src/server/db";

async function main() {
    console.log("Checking for users with invalid roles...");

    // Use executeRaw to bypass Prisma's type checking which would crash checking via model
    try {
        // Check how many users have empty role
        // Note: Syntax might vary depending on MySQL/Postgres. The user is using MySQL (provider = "mysql" in schema).
        const result = await db.$executeRaw`UPDATE User SET role = 'MARKETING_EMP' WHERE role = '' OR role IS NULL`;

        console.log(`Updated invalid roles. Rows affected: ${result}`);
    } catch (error) {
        console.error("Error updating roles:", error);
    }
}

main()
    .then(async () => {
        await db.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await db.$disconnect();
        process.exit(1);
    });
