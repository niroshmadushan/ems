import { PrismaClient, Role, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash("password123", 10);

    const users = [
        { email: "admin@ems.com", name: "Super Admin", role: Role.ADMIN },
        { email: "executive@ems.com", name: "Chief Executive", role: Role.CLEVEL },
        { email: "mhead@ems.com", name: "Management Head", role: Role.M_HEAD },
        { email: "buhead@ems.com", name: "Business Unit Head", role: Role.BU_HEAD },
        { email: "pm@ems.com", name: "Project Manager", role: Role.PM },
        { email: "marketing.head@ems.com", name: "Marketing Director", role: Role.MARKETING_HEAD },
        { email: "marketing.emp@ems.com", name: "Marketing Staff", role: Role.MARKETING_EMP },
        { email: "chanel.head@ems.com", name: "Channel Director", role: Role.CHANEL_HEAD },
        { email: "chanel.emp@ems.com", name: "Channel Staff", role: Role.CHANEL_EMP },
        { email: "finance.head@ems.com", name: "Finance Director", role: Role.FINANCE_HEAD },
        { email: "finance.emp@ems.com", name: "Finance Staff", role: Role.FINANCE_EMP },
        { email: "digital.head@ems.com", name: "Digital Director", role: Role.DIGITAL_HEAD },
        { email: "digital.emp@ems.com", name: "Digital Staff", role: Role.DIGITAL_EMP },
        { email: "presales.head@ems.com", name: "Presales Direct", role: Role.PRESALES_HEAD },
        { email: "presales.emp@ems.com", name: "Presales Staff", role: Role.PRESALES_EMP },
    ];

    console.log("🌱 Starting seed...");

    for (const user of users) {
        await prisma.user.upsert({
            where: { email: user.email },
            update: {},
            create: {
                email: user.email,
                name: user.name,
                password,
                role: user.role,
                status: UserStatus.ACTIVE,
                designation: "System User",
                department: "Operations",
            },
        });
        console.log(`Created user: ${user.email} (${user.role})`);
    }

    console.log("✅ Seeding finished.");
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
