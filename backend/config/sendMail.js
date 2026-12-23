
export const sendMail = async ({ email, subject, html }) => {
  try {
    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          "accept": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "Auth App",
            email: process.env.SMTP_USER,
          },
          to: [
            {
              email: email,
            },
          ],
          subject: subject,
          htmlContent: html,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Brevo API Error:", data);
      throw new Error(data.message || "Email sending failed");
    }

    console.log("Email sent:", data.messageId);

    return data;

  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};
