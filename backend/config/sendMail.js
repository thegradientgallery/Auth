import nodemailer from "nodemailer";
import { configDotenv } from "dotenv"; configDotenv();

export const sendMail=async({email,subject,html})=>{
  try {
    // Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // use STARTTLS (upgrade connection to TLS after connecting)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

try {
  const info = await transporter.sendMail({
    from: process.env.SMTP_USER, // sender address
    to: email, // list of recipients
    subject:subject, // subject line
  
    html:html, // HTML body
  });

  console.log("Message sent: %s", info.messageId);
  // Preview URL is only available when using an Ethereal test account
  console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
} catch (err) {
  console.error("Error while sending mail:", err);
}
  } catch (error) {
    console.log("sendMail error",error)
  }
}