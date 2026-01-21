import { z } from "zod";
import {
    createTRPCRouter,
    protectedProcedure,
} from "~/server/api/trpc";
import { TRPCError } from "@trpc/server";

export const cpmRouter = createTRPCRouter({
    // --- Customers ---
    getAllCustomers: protectedProcedure.query(async ({ ctx }) => {
        return ctx.db.customer.findMany({
            include: {
                user: {
                    select: { name: true, email: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }),

    createCustomer: protectedProcedure
        .input(
            z.object({
                name: z.string().min(1),
                industry: z.string().optional(),
                contactPerson: z.string().optional(),
                email: z.string().email().optional().or(z.literal("")),
                phone: z.string().optional(),
                address: z.string().optional(),
                website: z.string().optional(),
                remarks: z.string().optional(),
                logo: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            return ctx.db.customer.create({
                data: {
                    ...input,
                    creatorId: ctx.session.user.id,
                },
            });
        }),

    updateCustomer: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                name: z.string().min(1),
                industry: z.string().optional(),
                contactPerson: z.string().optional(),
                email: z.string().email().optional().or(z.literal("")),
                phone: z.string().optional(),
                address: z.string().optional(),
                website: z.string().optional(),
                remarks: z.string().optional(),
                logo: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { id, ...data } = input;
            const record = await ctx.db.customer.findUnique({ where: { id } });
            if (!record) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
            }
            if (record.creatorId !== ctx.session.user.id && ctx.session.user.role !== "ADMIN") {
                // For now, let's allow editing if it's a shared resource, BUT consistent with other modules restrict to creator/admin
                throw new TRPCError({ code: "FORBIDDEN", message: "Only creator or admin can update" });
            }

            return ctx.db.customer.update({
                where: { id },
                data,
            });
        }),

    deleteCustomer: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const record = await ctx.db.customer.findUnique({ where: { id: input.id } });
            if (!record) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
            }
            if (record.creatorId !== ctx.session.user.id && ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN", message: "Only creator or admin can delete" });
            }
            return ctx.db.customer.delete({
                where: { id: input.id },
            });
        }),

    // --- Partners ---
    getAllPartners: protectedProcedure.query(async ({ ctx }) => {
        return ctx.db.partner.findMany({
            include: {
                user: {
                    select: { name: true, email: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
    }),

    createPartner: protectedProcedure
        .input(
            z.object({
                name: z.string().min(1),
                type: z.string().optional(),
                contactPerson: z.string().optional(),
                email: z.string().email().optional().or(z.literal("")),
                phone: z.string().optional(),
                address: z.string().optional(),
                website: z.string().optional(),
                remarks: z.string().optional(),
                logo: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            return ctx.db.partner.create({
                data: {
                    ...input,
                    creatorId: ctx.session.user.id,
                },
            });
        }),

    updatePartner: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                name: z.string().min(1),
                type: z.string().optional(),
                contactPerson: z.string().optional(),
                email: z.string().email().optional().or(z.literal("")),
                phone: z.string().optional(),
                address: z.string().optional(),
                website: z.string().optional(),
                remarks: z.string().optional(),
                logo: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const { id, ...data } = input;
            const record = await ctx.db.partner.findUnique({ where: { id } });
            if (!record) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Partner not found" });
            }
            if (record.creatorId !== ctx.session.user.id && ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN", message: "Only creator or admin can update" });
            }
            return ctx.db.partner.update({
                where: { id },
                data,
            });
        }),

    deletePartner: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const record = await ctx.db.partner.findUnique({ where: { id: input.id } });
            if (!record) {
                throw new TRPCError({ code: "NOT_FOUND", message: "Partner not found" });
            }
            if (record.creatorId !== ctx.session.user.id && ctx.session.user.role !== "ADMIN") {
                throw new TRPCError({ code: "FORBIDDEN", message: "Only creator or admin can delete" });
            }
            return ctx.db.partner.delete({
                where: { id: input.id },
            });
        }),
});
