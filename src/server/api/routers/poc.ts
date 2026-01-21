import { z } from "zod";
import {
    createTRPCRouter,
    protectedProcedure,
} from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const pocRouter = createTRPCRouter({
    getAll: protectedProcedure.query(async ({ ctx }) => {
        const userRole = ctx.session.user.role;
        const userId = ctx.session.user.id;

        // Admin see all
        if (userRole === "ADMIN") {
            return ctx.db.pocdemo.findMany({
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

        // Others see their own + their reporters' if any
        return ctx.db.pocdemo.findMany({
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
                product: true,
            },
            orderBy: { createdAt: "desc" },
        });
    }),

    create: protectedProcedure
        .input(
            z.object({
                productId: z.string().optional(),
                customerName: z.string(),
                partnerName: z.string(),
                opportunityName: z.string(),
                requirement: z.string(),
                boq: z.string(),
                activityType: z.string(),
                date: z.date(),
                location: z.string(),
                participantName: z.string(),
                designation: z.string(),
                connexTeam: z.string(),
                nextStep: z.string(),
                remarks: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            return ctx.db.pocdemo.create({
                data: {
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
                customerName: z.string(),
                partnerName: z.string(),
                opportunityName: z.string(),
                requirement: z.string(),
                boq: z.string(),
                activityType: z.string(),
                date: z.date(),
                location: z.string(),
                participantName: z.string(),
                designation: z.string(),
                connexTeam: z.string(),
                nextStep: z.string(),
                remarks: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { id, ...data } = input;
            const record = await ctx.db.pocdemo.findUnique({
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

            return ctx.db.pocdemo.update({
                where: { id },
                data: {
                    ...data,
                    updatedAt: new Date(),
                },
            });
        }),
});
