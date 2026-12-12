import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendPasswordResetEmail = async (email: string, code: string): Promise<void> => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Your password reset code',
    text: `Your password reset code is: ${code}\n\nIt expires in 1 hour.`,
    html: `<p>Your password reset code is: <strong>${code}</strong></p><p>It expires in 1 hour.</p>`,
  });
};
