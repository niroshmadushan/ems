import { z } from "zod";
import {
    createTRPCRouter,
    protectedProcedure,
    publicProcedure,
} from "~/server/api/trpc";

export const productRouter = createTRPCRouter({
    create: protectedProcedure
        .input(z.object({
            name: z.string().min(1),
            description: z.string().min(1),
            logo: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            return ctx.db.product.create({
                data: {
                    name: input.name,
                    description: input.description,
                    logo: input.logo,
                },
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
                    { name: { contains: search } }, // Implicit case-insensitive in some MySQL collations, but good to keep simple
                    { description: { contains: search } },
                ],
            } : {};

            return ctx.db.product.findMany({
                where,
                orderBy: { createdAt: "desc" },
            });
        }),

    update: protectedProcedure
        .input(z.object({
            id: z.string(),
            name: z.string().min(1),
            description: z.string().min(1),
            logo: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
            return ctx.db.product.update({
                where: { id: input.id },
                data: {
                    name: input.name,
                    description: input.description,
                    logo: input.logo,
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
});
