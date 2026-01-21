import { db } from "~/server/db";
import { type otp_type } from "@prisma/client";

export const generateOTP = async (email: string, type: otp_type, userId?: string) => {
    // Generate a 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Set expiration to 10 minutes from now
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    // Delete any existing OTPs of the same type for this email
    await db.otp.deleteMany({
        where: {
            email,
            type,
        },
    });

    // Create the new OTP
    const otp = await db.otp.create({
        data: {
            id: crypto.randomUUID(),
            email,
            code,
            type,
            expires,
            userId,
        },
    });

    return otp;
};

export const verifyOTP = async (email: string, code: string, type: otp_type) => {
    const otp = await db.otp.findFirst({
        where: {
            email,
            code,
            type,
            expires: {
                gt: new Date(),
            },
        },
    });

    if (!otp) return false;

    // Delete the OTP after successful verification
    await db.otp.delete({
        where: {
            id: otp.id,
        },
    });

    return true;
};
