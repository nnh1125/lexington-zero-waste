import { resend } from "./resend";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  await resend.emails.send({
    from: "LexShareWare <noreply@lexshareware.org>",
    to,
    subject,
    html,
  });
}