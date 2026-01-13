import nodemailer from "nodemailer";
import { env } from "~/env";

export const transport = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: parseInt(env.SMTP_PORT),
  secure: env.SMTP_PORT === "465", // Port 465 uses SSL, others use STARTTLS
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASSWORD,
  },
  tls: {
    ciphers: "SSLv3",
    rejectUnauthorized: false,
  },
});

export const sendOTPEmail = async (email: string, code: string, type: "SIGNUP" | "SIGNIN" | "PASSWORD_RESET") => {
  const subjectMap = {
    SIGNUP: "Verify your email - EMS",
    SIGNIN: "Your sign-in code - EMS",
    PASSWORD_RESET: "Reset your password - EMS",
  };

  const messageMap = {
    SIGNUP: `Welcome to Employee Management Solution (EMS)! Your verification code is:`,
    SIGNIN: `Use the following code to sign in to your EMS account:`,
    PASSWORD_RESET: `You requested a password reset. Use the following code to update your password:`,
  };

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #333; text-align: center;">EMS Authentication</h2>
      <p style="font-size: 16px; color: #555;">${messageMap[type]}</p>
      <div style="font-size: 32px; font-weight: bold; text-align: center; padding: 20px; background: #f9f9f9; border-radius: 5px; letter-spacing: 5px; color: #2563eb;">
        ${code}
      </div>
      <p style="font-size: 14px; color: #888; text-align: center; margin-top: 20px;">
        This code will expire in 10 minutes. If you did not request this, please ignore this email.
      </p>
      <hr style="border: 0; border-top: 1px solid #eee; margin-top: 30px;" />
      <p style="font-size: 12px; color: #aaa; text-align: center;">
        &copy; ${new Date().getFullYear()} Connection Solution - Employee Management Solution
      </p>
    </div>
  `;

  await transport.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: subjectMap[type],
    html,
  });
};
