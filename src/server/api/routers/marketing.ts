import { z } from "zod";
import {
    createTRPCRouter,
    protectedProcedure,
} from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const marketingRouter = createTRPCRouter({
    getAll: protectedProcedure.query(async ({ ctx }) => {
        const userRole = ctx.session.user.role;
        const userId = ctx.session.user.id;

        // Admin see all
        if (userRole === "ADMIN") {
            return ctx.db.marketing.findMany({
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                    product: true,
                },
                orderBy: { createdAt: "desc" },
            });
        }

        // Others see their own + their reporters' + managed + responsibilities
        return ctx.db.marketing.findMany({
            where: {
                OR: [
                    { creatorId: userId },
                    { user: { reportingToId: userId } },
                    { product: { managerId: userId } },
                    { product: { productresponsibility: { some: { userId: userId } } } }
                ],
            },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                        reportingToId: true,
                    },
                },
                product: {
                    include: {
                        productresponsibility: {
                            select: {
                                userId: true,
                                activity: true
                            }
                        }
                    }
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }),

    create: protectedProcedure
        .input(
            z.object({
                productId: z.string().optional(),
                activityType: z.string(),
                activityName: z.string(),
                description: z.string(),
                date: z.date(),
                budget: z.string(),
                contribution: z.string(),
                objectives: z.string(),
                roi: z.string(),
                followUpActions: z.string(),
                nextStep: z.string(),
                remarks: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            return ctx.db.marketing.create({
                data: {
                    ...input,
                    ...input,
                    id: crypto.randomUUID(),
                    updatedAt: new Date(),
                    creatorId: ctx.session.user.id,
                },
            });
        }),

    update: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                productId: z.string().optional(),
                activityType: z.string(),
                activityName: z.string(),
                description: z.string(),
                date: z.date(),
                budget: z.string(),
                contribution: z.string(),
                objectives: z.string(),
                roi: z.string(),
                followUpActions: z.string(),
                nextStep: z.string(),
                remarks: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { id, ...data } = input;
            const record = await ctx.db.marketing.findUnique({
                where: { id },
            });

            if (!record) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Record not found",
                });
            }

            if (record.creatorId !== ctx.session.user.id && ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the creator or an admin can update this record.",
                });
            }

            return ctx.db.marketing.update({
                where: { id },
                data: {
                    ...data,
                    updatedAt: new Date()
                },
            });
        }),

    delete: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const record = await ctx.db.marketing.findUnique({
                where: { id: input.id },
            });

            if (!record) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Record not found",
                });
            }

            if (record.creatorId !== ctx.session.user.id && ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: "Only the creator or an admin can delete this record.",
                });
            }

            return ctx.db.marketing.delete({
                where: { id: input.id },
            });
        }),
});
