import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

interface SmtpConfig {
  host?: string;
  port?: number | string;
  user?: string;
  pass?: string;
  fromEmail?: string;
  adminEmail?: string;
}

export async function getSmtpConfig(): Promise<SmtpConfig | null> {
  const settings = await prisma.settings.findFirst();
  const cfg = settings?.smtpConfig as SmtpConfig | null;
  if (!cfg?.host || !cfg.port) return null;
  return cfg;
}

export async function sendMail(
  cfg: SmtpConfig,
  opts: { to: string; subject: string; html: string; replyTo?: string }
) {
  const port = Number(cfg.port);
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port,
    secure: port === 465,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
  });
  await transporter.sendMail({
    from: `"Daisy Hub" <${cfg.fromEmail || cfg.user}>`,
    ...opts,
  });
}

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
