import { z } from "zod";
import {
    createTRPCRouter,
    protectedProcedure,
} from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const challengeRouter = createTRPCRouter({
    getAll: protectedProcedure.query(async ({ ctx }) => {
        const userRole = ctx.session.user.role;
        const userId = ctx.session.user.id;

        // Admin see all
        if (userRole === "ADMIN") {
            return ctx.db.challenge.findMany({
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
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
        }

        // Others see their own + their reporters' + managed + responsibilities
        return ctx.db.challenge.findMany({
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
                challenge: z.string(),
                improvement: z.string(),
                nextSteps: z.string(),
                remarks: z.string().optional(),
                date: z.date(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            return ctx.db.challenge.create({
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
                challenge: z.string(),
                improvement: z.string(),
                nextSteps: z.string(),
                remarks: z.string().optional(),
                date: z.date(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { id, ...data } = input;
            const record = await ctx.db.challenge.findUnique({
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

            return ctx.db.challenge.update({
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
            const record = await ctx.db.challenge.findUnique({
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

            return ctx.db.challenge.delete({
                where: { id: input.id },
            });
        }),
});
