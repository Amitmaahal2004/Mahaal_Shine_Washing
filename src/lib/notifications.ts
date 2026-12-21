import { prisma } from "./prisma";

export type NotificationType =
  | "NEW_BOOKING"
  | "CONFIRMED"
  | "CANCELLED"
  | "STAFF_ASSIGNED"
  | "WASH_STARTED"
  | "WASH_COMPLETED"
  | "PASSWORD_RESET"
  | "ANNOUNCEMENT";

export async function createNotification(input: {
  userId?: string | null;
  targetRole?: "ADMIN" | "STAFF" | "CUSTOMER" | "ALL" | null;
  bookingId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  channel?: "IN_APP" | "EMAIL" | "WHATSAPP";
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId ?? null,
        targetRole: input.targetRole ?? null,
        bookingId: input.bookingId ?? null,
        type: input.type,
        title: input.title,
        message: input.message,
        channel: input.channel ?? "IN_APP",
      },
    });
  } catch (err) {
    console.error("[Notification create failed]", err);
  }
}

/**
 * Optional email delivery adapter.
 * Uses RESEND_API_KEY or EMAIL_WEBHOOK_URL if configured in env; otherwise logs safely in dev.
 */
export async function sendEmailIfConfigured(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ delivered: boolean; provider: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "noreply@mahaalsyndicate.com";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [params.to],
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
      });
      return { delivered: res.ok, provider: "resend" };
    } catch (err) {
      console.error("[Resend email failed]", err);
      return { delivered: false, provider: "resend" };
    }
  }

  const webhookUrl = process.env.EMAIL_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, ...params }),
      });
      return { delivered: res.ok, provider: "webhook" };
    } catch (err) {
      console.error("[Webhook email failed]", err);
      return { delivered: false, provider: "webhook" };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[DEV EMAIL] To: ${params.to} | Subject: ${params.subject}\n${params.text}`);
  }
  return { delivered: false, provider: "console" };
}
