import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { generateOTP, verifyOTP } from "~/server/auth/otp";
import { sendOTPEmail } from "~/server/auth/email";
import { Role } from "@prisma/client";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";

export const authRouter = createTRPCRouter({
    sendSignUpOTP: publicProcedure
        .input(z.object({ email: z.string().email() }))
        .mutation(async ({ ctx, input }) => {
            const existingUser = await ctx.db.user.findUnique({
                where: { email: input.email },
            });
            if (existingUser) {
                throw new TRPCError({
                    code: "CONFLICT",
                    message: "User already exists",
                });
            }
            const otp = await generateOTP(input.email, "SIGNUP");
            await sendOTPEmail(input.email, otp.code, "SIGNUP");
            return { success: true };
        }),

    signUp: publicProcedure
        .input(z.object({
            email: z.string().email(),
            name: z.string().min(2),
            password: z.string().min(8),
            code: z.string().length(6),
            role: z.nativeEnum(Role),
        }))
        .mutation(async ({ ctx, input }) => {
            const isValid = await verifyOTP(input.email, input.code, "SIGNUP");
            if (!isValid) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Invalid or expired OTP",
                });
            }

            const hashedPassword = await bcrypt.hash(input.password as string, 12);

            return await ctx.db.user.create({
                data: {
                    email: input.email,
                    name: input.name,
                    password: hashedPassword,
                    role: input.role,
                },
            });
        }),

    sendSignInOTP: publicProcedure
        .input(z.object({
            email: z.string().email(),
            password: z.string().min(1),
        }))
        .mutation(async ({ ctx, input }) => {
            const user = await ctx.db.user.findUnique({
                where: { email: input.email },
            });
            if (!user || !user.password) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "User not found or password not set",
                });
            }

            const isPasswordValid = await bcrypt.compare(input.password, user.password);
            if (!isPasswordValid) {
                throw new TRPCError({
                    code: "UNAUTHORIZED",
                    message: "Invalid email or password",
                });
            }

            const otp = await generateOTP(input.email, "SIGNIN", user.id);
            await sendOTPEmail(input.email, otp.code, "SIGNIN");
            return { success: true };
        }),

    sendResetPasswordOTP: publicProcedure
        .input(z.object({ email: z.string().email() }))
        .mutation(async ({ ctx, input }) => {
            const user = await ctx.db.user.findUnique({
                where: { email: input.email },
            });
            if (!user) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "User not found",
                });
            }
            const otp = await generateOTP(input.email, "PASSWORD_RESET", user.id);
            await sendOTPEmail(input.email, otp.code, "PASSWORD_RESET");
            return { success: true };
        }),

    verifyResetOTP: publicProcedure
        .input(z.object({
            email: z.string().email(),
            code: z.string().length(6),
        }))
        .mutation(async ({ input }) => {
            const isValid = await verifyOTP(input.email, input.code, "PASSWORD_RESET");
            if (!isValid) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Invalid or expired OTP",
                });
            }
            return { success: true };
        }),

    resetPassword: publicProcedure
        .input(z.object({
            email: z.string().email(),
            code: z.string().length(6),
            newPassword: z.string().min(8),
        }))
        .mutation(async ({ ctx, input }) => {
            const isValid = await verifyOTP(input.email, input.code, "PASSWORD_RESET");
            if (!isValid) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Invalid or expired OTP",
                });
            }

            const hashedPassword = await bcrypt.hash(input.newPassword as string, 12);

            return await ctx.db.user.update({
                where: { email: input.email },
                data: {
                    password: hashedPassword,
                },
            });
        }),
});
