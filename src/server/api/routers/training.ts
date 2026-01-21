import { z } from "zod";
import {
    createTRPCRouter,
    protectedProcedure,
} from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const trainingRouter = createTRPCRouter({
    getAll: protectedProcedure
        .input(
            z.object({
                page: z.number().min(1).default(1),
                pageSize: z.number().min(1).max(100).default(10),
                searchTerm: z.string().optional(),
                productId: z.string().optional(),
                startDate: z.string().optional(),
                endDate: z.string().optional(),
            })
        )
        .query(async ({ ctx, input }) => {
            const userRole = ctx.session.user.role;
            const userId = ctx.session.user.id;
            const { page, pageSize, searchTerm, productId, startDate, endDate } = input;

            // Base Permission Filter
            const permissionFilter = userRole === "ADMIN" ? {} : {
                OR: [
                    { creatorId: userId },
                    { user: { reportingToId: userId } },
                    { product: { managerId: userId } },
                    { product: { productresponsibility: { some: { userId: userId } } } }
                ]
            };

            // User Filters
            const filters: any = { AND: [permissionFilter] };

            if (searchTerm) {
                filters.AND.push({
                    OR: [
                        { partnerCustomer: { contains: searchTerm } }, // Removed mode: 'insensitive' as usage depends on DB provider, but usually safe to omit if not needed or add if Postgres
                        { technology: { contains: searchTerm } },
                        { user: { name: { contains: searchTerm } } }
                    ]
                });
            }

            if (productId && productId !== "all") {
                if (productId === "unassigned") {
                    filters.AND.push({ productId: null });
                } else {
                    filters.AND.push({ productId });
                }
            }

            if (startDate && endDate) {
                filters.AND.push({
                    date: {
                        gte: new Date(startDate),
                        lte: new Date(endDate),
                    }
                });
            }

            const [totalCount, items] = await Promise.all([
                ctx.db.training.count({ where: filters }),
                ctx.db.training.findMany({
                    where: filters,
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
                    skip: (page - 1) * pageSize,
                    take: pageSize,
                })
            ]);

            return { items, totalCount };
        }),

    create: protectedProcedure
        .input(
            z.object({
                productId: z.string().optional(),
                technology: z.string(),
                partnerCustomer: z.string(),
                date: z.date(),
                duration: z.string(),
                trainingType: z.string(),
                nextStep: z.string(),
                budget: z.number().or(z.string().transform(v => parseFloat(v))),
                contribution: z.string(),
                remarks: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            return ctx.db.training.create({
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
                technology: z.string(),
                partnerCustomer: z.string(),
                date: z.date(),
                duration: z.string(),
                trainingType: z.string(),
                nextStep: z.string(),
                budget: z.number().or(z.string().transform(v => parseFloat(v))),
                contribution: z.string(),
                remarks: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { id, ...data } = input;
            const record = await ctx.db.training.findUnique({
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

            return ctx.db.training.update({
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
            const record = await ctx.db.training.findUnique({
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

            return ctx.db.training.delete({
                where: { id: input.id },
            });
        }),
});
