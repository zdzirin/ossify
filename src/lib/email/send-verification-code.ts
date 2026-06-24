import "server-only";

type SendVerificationCodeInput = {
  email: string;
  code: string;
  purpose: "signin" | "signup";
};

function getPurposeLabel(purpose: "signin" | "signup") {
  return purpose === "signup" ? "complete your signup" : "sign in";
}

export async function sendVerificationCode({
  email,
  code,
  purpose,
}: SendVerificationCodeInput) {
  const subject = `${code} is your Ossify verification code`;
  const text = [
    `Your Ossify verification code is ${code}.`,
    `Use it to ${getPurposeLabel(purpose)}.`,
    "This code expires in 10 minutes.",
    "If you did not request this, you can ignore this email.",
  ].join("\n\n");

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Ossify <onboarding@resend.dev>";

  if (!apiKey) {
    console.info(
      `[ossify-auth] Verification code for ${email} (${purpose}): ${code}`,
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject,
      text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to send verification email: ${body}`);
  }
}
