interface SendOtpEmailParams {
  to: string;
  code: string;
  purpose: "LOGIN" | "REGISTER";
}

interface SendPasswordResetEmailParams {
  to: string;
  resetUrl: string;
}

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

function assertValidSender(senderEmail: string) {
  if (senderEmail.endsWith(".local") || senderEmail.includes("localhost")) {
    throw new Error("BREVO_SENDER_EMAIL must be a verified Brevo sender address");
  }
}

export async function sendOtpEmail({ to, code, purpose }: SendOtpEmailParams) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "TechStore";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration is missing");
  }
  assertValidSender(senderEmail);

  const title = purpose === "REGISTER" ? "Verify your TechStore account" : "Your TechStore login code";
  const action = purpose === "REGISTER" ? "finish creating your account" : "sign in to your account";

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject: title,
      htmlContent: `
        <div style="margin:0;background:#f8fafc;padding:32px;font-family:Inter,Arial,sans-serif;color:#0f172a">
          <div style="margin:0 auto;max-width:520px;border-radius:28px;background:#ffffff;padding:32px;box-shadow:0 24px 60px rgba(15,23,42,.08)">
            <div style="font-size:14px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#00b4ff">TechStore</div>
            <h1 style="margin:16px 0 8px;font-size:28px;line-height:1.2">${title}</h1>
            <p style="margin:0 0 24px;color:#475569;line-height:1.7">Use this 6-digit code to ${action}. It expires in 5 minutes.</p>
            <div style="border-radius:22px;background:linear-gradient(135deg,#00b4ff,#7029d9);padding:2px">
              <div style="border-radius:20px;background:#fff;padding:22px;text-align:center">
                <div style="font-size:38px;font-weight:800;letter-spacing:.28em;color:#0f172a">${code}</div>
              </div>
            </div>
            <p style="margin:24px 0 0;color:#64748b;font-size:13px;line-height:1.7">If you did not request this code, you can ignore this email.</p>
          </div>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Brevo send failed: ${message}`);
  }
}

export async function sendPasswordResetEmail({ to, resetUrl }: SendPasswordResetEmailParams) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "TechStore";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration is missing");
  }
  assertValidSender(senderEmail);

  const subject = "Reset your TechStore password";

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: `
        <div style="margin:0;background:#f8fafc;padding:32px;font-family:Inter,Arial,sans-serif;color:#0f172a">
          <div style="margin:0 auto;max-width:520px;border-radius:28px;background:#ffffff;padding:32px;box-shadow:0 24px 60px rgba(15,23,42,.08)">
            <div style="font-size:14px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#00b4ff">TechStore</div>
            <h1 style="margin:16px 0 8px;font-size:28px;line-height:1.2">Reset your password</h1>
            <p style="margin:0 0 24px;color:#475569;line-height:1.7">Use the secure link below to choose a new password. This link expires soon and can only be used once.</p>
            <div style="text-align:center">
              <a href="${resetUrl}" style="display:inline-block;border-radius:999px;background:linear-gradient(135deg,#00b4ff,#7029d9);padding:14px 26px;color:#fff;text-decoration:none;font-weight:700">Reset password</a>
            </div>
            <p style="margin:24px 0 0;color:#64748b;font-size:13px;line-height:1.7">If the button does not work, copy and paste this link into your browser:</p>
            <p style="word-break:break-all;color:#0f172a;font-size:13px;line-height:1.7">${resetUrl}</p>
          </div>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Brevo send failed: ${message}`);
  }
}
