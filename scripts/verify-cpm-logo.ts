import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("Verifying Customer Logo Field...");

    // Create a dummy customer
    const customer = await prisma.customer.create({
        data: {
            name: "Test Logo Customer",
            creatorId: "user_id_placeholder", // We might need a real user ID or just let it fail on FK constraint if we don't have one, but we just want to see if 'logo' is accepted.
            // Actually, we need a valid creatorId or we can't create. 
            // Let's try to find an existing user first.
        }
    }).catch(e => {
        // If we fail on creatorId, that's fine, we just want to know if 'logo' was rejected as unknown argument.
        // But better to find a user.
        return null;
    });

    // Let's just create a raw update call that we know would fail if logo doesn't exist.
    // We can try to update an existing customer if we find one.
    const firstCustomer = await prisma.customer.findFirst();

    if (!firstCustomer) {
        console.log("No customers found to test update.");
        return;
    }

    console.log(`Found customer: ${firstCustomer.name} (${firstCustomer.id})`);

    try {
        await prisma.customer.update({
            where: { id: firstCustomer.id },
            data: {
                logo: "data:image/png;base64,teststring",
            }
        });
        console.log("SUCCESS: Logo field updated successfully.");
    } catch (error: any) {
        console.error("FAILURE: Could not update logo.");
        console.error(error.message);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
