import { z } from "zod";
import {
    createTRPCRouter,
    protectedProcedure,
    publicProcedure,
} from "~/server/api/trpc";

// Helper to get effective user IDs (Self + Downline for Heads)
async function getEffectiveUserIds(ctx: any, userId: string, role: string) {
    const targetUserIds = new Set<string>();
    targetUserIds.add(userId);

    // If HEAD role, fetch team tasks
    if (role.endsWith("_HEAD") || role === "SALES_HEAD") {
        // 1. Recursive Downline Fetch (Hierarchy)
        let queue = [userId];
        const visited = new Set<string>();
        visited.add(userId);

        while (queue.length > 0) {
            const currentLevelIds = [...queue];
            queue = [];

            const directReports = await ctx.db.user.findMany({
                where: { reportingToId: { in: currentLevelIds } },
                select: { id: true }
            });

            for (const report of directReports) {
                if (!visited.has(report.id)) {
                    visited.add(report.id);
                    targetUserIds.add(report.id);
                    queue.push(report.id);
                }
            }
        }

        // 2. Role-Based Fallback (Department)
        const roleMap: Record<string, string[]> = {
            "MARKETING_HEAD": ["MARKETING_EMP"],
            "CHANEL_HEAD": ["CHANEL_EMP"],
            "FINANCE_HEAD": ["FINANCE_EMP"],
            "DIGITAL_HEAD": ["DIGITAL_EMP"],
            "PRESALES_HEAD": ["PRESALES_EMP"],
            "M_HEAD": ["PM", "BU_HEAD"]
        };

        const targetSubRoles = roleMap[role];
        if (targetSubRoles) {
            const departmentUsers = await ctx.db.user.findMany({
                where: { role: { in: targetSubRoles }, OR: [{ status: "ACTIVE" }, { status: "DEACTIVATED" }] },
                select: { id: true }
            });
            departmentUsers.forEach((u: { id: string }) => targetUserIds.add(u.id));
        }
    }
    return Array.from(targetUserIds);
}

export const productRouter = createTRPCRouter({
    create: protectedProcedure
        .input(z.object({
            name: z.string().min(1),
            description: z.string().min(1),
            logo: z.string().optional(),
            managerId: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            return ctx.db.product.create({
                data: {
                    name: input.name,
                    description: input.description,
                    logo: input.logo,
                    managerId: input.managerId,
                },
            });
        }),

    update: protectedProcedure
        .input(z.object({
            id: z.string(),
            name: z.string().min(1),
            description: z.string().min(1),
            logo: z.string().optional(),
            managerId: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            return ctx.db.product.update({
                where: { id: input.id },
                data: {
                    name: input.name,
                    description: input.description,
                    logo: input.logo,
                    managerId: input.managerId,
                },
            });
        }),

    delete: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            return ctx.db.product.delete({
                where: { id: input.id },
            });
        }),

    // -- Product Responsibility Features --

    getEligibleUsers: protectedProcedure
        .query(async ({ ctx }) => {
            return ctx.db.user.findMany({
                where: {
                    role: {
                        in: [
                            "PM",
                            "MARKETING_EMP",
                            "CHANEL_EMP",
                            "FINANCE_EMP",
                            "DIGITAL_EMP",
                            "PRESALES_EMP"
                        ]
                    },
                    status: "ACTIVE"
                },
                select: {
                    id: true,
                    name: true,
                    image: true,
                    role: true
                },
                orderBy: { name: "asc" }
            });
        }),

    updateActivityUsers: protectedProcedure
        .input(z.object({
            productId: z.string(),
            activity: z.string(),
            userIds: z.array(z.string())
        }))
        .mutation(async ({ ctx, input }) => {
            const { productId, activity, userIds } = input;

            // Transaction: Delete existing for this activity -> Create new
            return ctx.db.$transaction(async (tx: any) => {
                // 1. Remove all users currently assigned to this activity for this product
                await tx.productresponsibility.deleteMany({
                    where: {
                        productId,
                        activity
                    }
                });

                // 2. Add the new selection
                if (userIds.length > 0) {
                    await tx.productresponsibility.createMany({
                        data: userIds.map(userId => ({
                            productId,
                            activity,
                            userId
                        }))
                    });
                }
            });
        }),

    getAll: protectedProcedure
        .input(z.object({
            search: z.string().optional(),
        }).optional())
        .query(async ({ ctx, input }) => {
            const { search } = input || {};

            const where = search ? {
                OR: [
                    { name: { contains: search } },
                    { description: { contains: search } },
                ],
            } : {};

            return ctx.db.product.findMany({
                where,
                include: {
                    manager: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        }
                    },
                    productresponsibility: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    image: true,
                                    role: true
                                }
                            }
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
            });
        }),

    getMyProducts: protectedProcedure
        .query(async ({ ctx }) => {
            return ctx.db.product.findMany({
                where: {
                    managerId: ctx.session.user.id
                },
                include: {
                    manager: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        }
                    },
                    productresponsibility: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    image: true,
                                    role: true
                                }
                            }
                        }
                    }
                },
                orderBy: { createdAt: "desc" },
            });
        }),
    getMyResponsibilities: protectedProcedure
        .query(async ({ ctx }) => {
            const userIds = await getEffectiveUserIds(ctx, ctx.session.user.id, ctx.session.user.role);
            return ctx.db.productresponsibility.findMany({
                where: {
                    userId: { in: userIds }
                },
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            logo: true,
                            description: true
                        }
                    },
                    user: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                            role: true
                        }
                    }
                },
                orderBy: { productId: "asc" }
            });
        }),

    getAssignable: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } }, productresponsibility: { include: { user: { select: { id: true, name: true, image: true, role: true } } } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: { productresponsibility: { some: { userId: { in: userIds } } } },
                include: { user: { select: { id: true, name: true, image: true } }, productresponsibility: { include: { user: { select: { id: true, name: true, image: true, role: true } } } } },
                orderBy: { createdAt: "desc" },
            });
        }),

    getVisible: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } }, productresponsibility: { include: { user: { select: { id: true, name: true, image: true, role: true } } } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: {
                    OR: [
                        { managerId: userId },
                        { productresponsibility: { some: { userId: { in: userIds } } } }
                    ]
                },
                include: { user: { select: { id: true, name: true, image: true } }, productresponsibility: { include: { user: { select: { id: true, name: true, image: true, role: true } } } } },
                orderBy: { createdAt: "desc" },
            });
        }),

    getTrainingAssignable: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: { productresponsibility: { some: { userId: { in: userIds }, activity: "Training" } } },
                include: { user: { select: { id: true, name: true, image: true } } },
                orderBy: { createdAt: "desc" },
            });
        }),

    getChallengeAssignable: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: { productresponsibility: { some: { userId: { in: userIds }, activity: "Challenge" } } },
                include: { user: { select: { id: true, name: true, image: true } } },
                orderBy: { createdAt: "desc" },
            });
        }),

    getKeyAccountAssignable: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: { productresponsibility: { some: { userId: { in: userIds }, activity: "Key Account" } } },
                include: { user: { select: { id: true, name: true, image: true } } },
                orderBy: { createdAt: "desc" },
            });
        }),

    getChannelAssignable: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: { productresponsibility: { some: { userId: { in: userIds }, activity: "Channel" } } },
                include: { user: { select: { id: true, name: true, image: true } } },
                orderBy: { createdAt: "desc" },
            });
        }),

    getMarketingAssignable: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: { productresponsibility: { some: { userId: { in: userIds }, activity: "Marketing" } } },
                include: { user: { select: { id: true, name: true, image: true } } },
                orderBy: { createdAt: "desc" },
            });
        }),

    getSalesAssignable: protectedProcedure
        .query(async ({ ctx }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;

            if (userRole === "ADMIN") {
                return ctx.db.product.findMany({
                    include: { user: { select: { id: true, name: true, image: true } } },
                    orderBy: { createdAt: "desc" },
                });
            }

            const userIds = await getEffectiveUserIds(ctx, userId, userRole);
            return ctx.db.product.findMany({
                where: { productresponsibility: { some: { userId: { in: userIds }, activity: "Sales" } } },
                include: { user: { select: { id: true, name: true, image: true } } },
                orderBy: { createdAt: "desc" },
            });
        }),
});
