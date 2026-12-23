
import nodemailer from "nodemailer";


const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.BREVO_USER,
    pass: process.env.BREVO_SMTP_KEY,
  },
});


export const sendMail = async ({ email, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: email,
      subject,
      html,
    });

    console.log("Email sent:", info.messageId);

    return info;

  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};
