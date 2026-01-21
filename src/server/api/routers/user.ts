import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";
import { user_role } from "@prisma/client";
import bcrypt from "bcryptjs";

export const userRouter = createTRPCRouter({
    getMe: protectedProcedure.query(({ ctx }) => {
        return ctx.db.user.findUnique({
            where: { id: ctx.session.user.id },
        });
    }),

    updateProfile: protectedProcedure
        .input(z.object({
            name: z.string().optional(),
            image: z.string().optional(),
            phoneNumber: z.string().optional(),
            designation: z.string().optional(),
            department: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            return await ctx.db.user.update({
                where: { id: ctx.session.user.id },
                data: input,
            });
        }),

    getAllUsers: protectedProcedure.query(async ({ ctx }) => {
        // console.log("getAllUsers called by:", ctx.session.user.name, "Role:", ctx.session.user.role);

        if (ctx.session.user.role !== "ADMIN") {
            console.warn("getAllUsers: Access denied for role", ctx.session.user.role);
            throw new TRPCError({ code: "FORBIDDEN" });
        }

        try {
            const users = await ctx.db.user.findMany({
                orderBy: { name: 'asc' },
                include: {
                    reportingTo: {
                        select: { id: true, name: true, email: true, role: true }
                    },
                    reporters: {
                        select: { id: true, name: true }
                    }
                }
            });
            // console.log(`getAllUsers: Found ${users.length} users`);
            return users;
        } catch (error) {
            console.error("getAllUsers: DB Error", error);
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "Failed to fetch users",
                cause: error
            });
        }
    }),

    getMyTeam: protectedProcedure.query(async ({ ctx }) => {
        const currentUserId = ctx.session.user.id;

        // iterative breadth-first fetch to get the full subtree
        const team: any[] = [];
        let queue = [currentUserId];
        const visited = new Set<string>();

        // Include the user themselves as the root
        const currentUser = await ctx.db.user.findUnique({
            where: { id: currentUserId },
            include: {
                reportingTo: {
                    select: { id: true, name: true, email: true, role: true }
                }
            }
        });
        if (currentUser) team.push(currentUser);

        while (queue.length > 0) {
            const currentLevelIds = [...queue];
            queue = []; // clear for next level

            const directReports = await ctx.db.user.findMany({
                where: {
                    reportingToId: { in: currentLevelIds }
                },
                include: {
                    reportingTo: {
                        select: { id: true, name: true, email: true, role: true }
                    },
                    reporters: {
                        select: { id: true, name: true }
                    }
                }
            });

            for (const report of directReports) {
                if (!visited.has(report.id)) {
                    visited.add(report.id);
                    team.push(report);
                    queue.push(report.id);
                }
            }
        }

        return team;
    }),

    adminUpdateUser: protectedProcedure
        .input(z.object({
            id: z.string(),
            name: z.string().optional(),
            email: z.string().optional(),
            role: z.string().optional(),
            designation: z.string().optional(),
            department: z.string().optional(),
            status: z.string().optional(),
            reportingToId: z.string().optional().nullable(),
        }))
        .mutation(async ({ ctx, input }) => {
            if (ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN" });
            }
            const { id, ...data } = input;
            return await ctx.db.user.update({
                where: { id },
                data: data as any,
            });
        }),

    updateNodePosition: protectedProcedure
        .input(z.object({
            id: z.string(),
            x: z.number(),
            y: z.number()
        }))
        .mutation(async ({ ctx, input }) => {
            if (ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN" });
            }
            return await ctx.db.user.update({
                where: { id: input.id },
                data: { nodeX: input.x, nodeY: input.y }
            });
        }),

    batchUpdateOrg: protectedProcedure
        .input(z.array(z.object({
            id: z.string(),
            reportingToId: z.string().nullable().optional(),
            nodeX: z.number().nullable().optional(),
            nodeY: z.number().nullable().optional()
        })))
        .mutation(async ({ ctx, input }) => {
            if (ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN" });
            }

            // Execute all updates in a transaction for data integrity
            return await ctx.db.$transaction(
                input.map(u =>
                    ctx.db.user.update({
                        where: { id: u.id },
                        data: {
                            reportingToId: u.reportingToId,
                            nodeX: u.nodeX,
                            nodeY: u.nodeY
                        }
                    })
                )
            );
        }),

    toggleStatus: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            if (ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN" });
            }
            const user = await ctx.db.user.findUnique({ where: { id: input.id } });
            if (!user) throw new TRPCError({ code: "NOT_FOUND" });

            return await ctx.db.user.update({
                where: { id: input.id },
                data: {
                    status: user.status === "ACTIVE" ? "DEACTIVATED" : "ACTIVE"
                }
            });
        }),

    deleteUser: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            if (ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN" });
            }
            return await ctx.db.user.delete({
                where: { id: input.id }
            });
        }),

    adminCreateUser: protectedProcedure
        .input(z.object({
            email: z.string().email(),
            name: z.string().min(2),
            password: z.string().min(8),
            role: z.string(),
            designation: z.string().optional(),
            department: z.string().optional(),
            reportingToId: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            if (ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN" });
            }

            const existingUser = await ctx.db.user.findUnique({
                where: { email: input.email },
            });
            if (existingUser) {
                throw new TRPCError({ code: "CONFLICT", message: "Email already registered" });
            }

            const hashedPassword = await bcrypt.hash(input.password, 12);

            return await ctx.db.user.create({
                data: {
                    email: input.email,
                    name: input.name,
                    password: hashedPassword,
                    role: input.role as user_role,
                    designation: input.designation,
                    department: input.department,
                    status: "ACTIVE",
                    reportingToId: input.reportingToId,
                },
            });
        }),

    getSystemStats: protectedProcedure.query(async ({ ctx }) => {
        if (ctx.session.user.role !== "ADMIN") {
            throw new TRPCError({ code: "FORBIDDEN" });
        }

        const [totalUsers, activeNow, roleDistribution, dailyLogins] = await ctx.db.$transaction([
            ctx.db.user.count(),
            ctx.db.user.count({
                where: {
                    lastActive: {
                        gte: new Date(Date.now() - 5 * 60 * 1000), // Active in last 5 mins
                    },
                },
            }),
            ctx.db.user.groupBy({
                by: ['role'],
                _count: { _all: true },
            }),
            ctx.db.loginlog.groupBy({
                by: ['userId'], // This is a simplified proxy for daily activity
                _count: { _all: true },
            }),
        ]);

        return {
            totalUsers,
            onlineUsers: activeNow,
            roleDistribution,
            // Mocking some extra stats for the dashboard since real time-series requires more schema work
            dbUsage: (totalUsers * 0.5).toFixed(2) + " MB",
            systemHealth: 98.4,
        };
    }),

    getUserLogs: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ ctx, input }) => {
            const isHead = ctx.session.user.role.endsWith("_HEAD") || ctx.session.user.role === "SALES_HEAD";
            if (ctx.session.user.role !== "ADMIN" && ctx.session.user.id !== input.id && !isHead) {
                throw new TRPCError({ code: "FORBIDDEN" });
            }

            return await ctx.db.user.findUnique({
                where: { id: input.id },
                include: {
                    loginlog: {
                        orderBy: { timestamp: 'desc' },
                        take: 20
                    },
                    product: {
                        select: {
                            id: true,
                            name: true,
                            logo: true
                        }
                    },
                    productresponsibility: {
                        include: {
                            product: {
                                select: {
                                    id: true,
                                    name: true,
                                    logo: true
                                }
                            }
                        }
                    }
                }
            });
        }),
});
