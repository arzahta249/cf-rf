import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../../data/museum";

interface ConfessionPayload {
  sessionId?: string;
  latestStep?: string;
  isComplete?: boolean;
  summaryLines?: string[];
  answers?: {
    decision?: string;
    decemberInvite?: string;
    waitDuration?: string;
    hasFeelings?: string;
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatWibTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "full",
      timeStyle: "medium",
      timeZone: "Asia/Jakarta",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

async function saveLocalBackup(record: Record<string, unknown>) {
  try {
    const dir = path.join(process.cwd(), "data");
    const file = path.join(dir, "responses.json");
    await fs.mkdir(dir, { recursive: true });
    let list: Record<string, unknown>[] = [];
    try {
      const raw = await fs.readFile(file, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
    const idx = list.findIndex((item) => item.sessionId === record.sessionId);
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.push(record);
    }
    await fs.writeFile(file, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // Abaikan jika filesystem tidak bisa ditulis (mis. serverless read-only)
  }
}

export async function POST(request: Request) {
  let body: ConfessionPayload;
  try {
    body = (await request.json()) as ConfessionPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const sessionId = String(body.sessionId || `sess-${Date.now()}`);
  const latestStep = String(body.latestStep || "Jawaban baru");
  const isComplete = Boolean(body.isComplete);
  const summaryLines = Array.isArray(body.summaryLines)
    ? body.summaryLines.map((l) => String(l))
    : [];
  const answers = body.answers || {};

  const targetEmail =
    process.env.CONFESSION_TO_EMAIL || config.email || "alifiarzahta@gmail.com";
  const timeWib = formatWibTime(new Date());

  await saveLocalBackup({
    sessionId,
    updatedAt: timeWib,
    isComplete,
    latestStep,
    answers,
    summaryLines,
  });

  const subject = isComplete
    ? `[${config.museumTitle}] Rangkuman Lengkap Jawaban`
    : `[${config.museumTitle}] Update Jawaban — ${latestStep}`;

  const plainText = [
    `Rangkuman Jawaban dari ${config.museumTitle}`,
    `Waktu: ${timeWib} WIB`,
    `Status: ${isComplete ? "Selesai" : "Sedang mengisi"}`,
    "",
    `Input Terbaru: ${latestStep}`,
    "",
    "--- RANGKUMAN LENGKAP (1 RINGKASAN) ---",
    ...(summaryLines.length > 0
      ? summaryLines.map((line, i) => `${i + 1}. ${line}`)
      : ["- Belum ada rincian -"]),
    "",
    `ID Sesi: ${sessionId}`,
  ].join("\n");

  const htmlRows = summaryLines
    .map(
      (line, i) =>
        `<li style="margin:6px 0;color:#2c1215;"><strong>${i + 1}.</strong> ${escapeHtml(
          line
        )}</li>`
    )
    .join("");

  const html = `
    <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:24px;background:#faf2e6;border:1px solid #d4a94f;border-radius:12px;color:#36171a;">
      <p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#8a5d25;">${escapeHtml(
        config.museumTitle
      )}</p>
      <h2 style="margin:6px 0 12px;color:#4c0b15;">${
        isComplete ? "Rangkuman Lengkap Jawaban" : "Update Jawaban Baru"
      }</h2>
      <p style="margin:0 0 16px;font-size:13px;color:#6e4b3a;">
        Waktu: ${escapeHtml(timeWib)} WIB · Status: <strong>${
    isComplete ? "Selesai" : "Sedang mengisi"
  }</strong>
      </p>
      <div style="padding:12px 16px;background:#fffaf0;border-left:4px solid #7a1022;border-radius:6px;margin-bottom:16px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#8a5d25;">Input Terbaru</div>
        <div style="margin-top:4px;font-size:16px;font-weight:bold;color:#4c0b15;">${escapeHtml(
          latestStep
        )}</div>
      </div>
      <div style="padding:14px 16px;background:#ffffff;border:1px solid #dec9a4;border-radius:8px;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1.5px;color:#7a1022;margin-bottom:8px;">
          Semua Jawaban Dirangkum Jadi 1
        </div>
        <ol style="margin:0;padding-left:20px;">
          ${htmlRows || "<li>Belum ada rincian</li>"}
        </ol>
      </div>
      <p style="margin:14px 0 0;font-size:11px;color:#8c7361;">ID Sesi: ${escapeHtml(
        sessionId
      )}</p>
    </div>
  `;

  // 1. Kirim via Gmail SMTP jika GMAIL_APP_PASSWORD tersedia
  const gmailPass = process.env.GMAIL_APP_PASSWORD;
  if (gmailPass) {
    const gmailUser = process.env.GMAIL_USER || targetEmail;
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });
      await transporter.sendMail({
        from: `"${config.museumTitle}" <${gmailUser}>`,
        to: targetEmail,
        subject,
        text: plainText,
        html,
      });
      return NextResponse.json({ ok: true, delivered: true, provider: "gmail" });
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          delivered: false,
          provider: "gmail",
          error: err instanceof Error ? err.message : "Failed to send email",
        },
        { status: 500 }
      );
    }
  }

  // 2. Kirim via Resend API jika RESEND_API_KEY tersedia
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.RESEND_FROM || `${config.museumTitle} <onboarding@resend.dev>`,
          to: [targetEmail],
          subject,
          text: plainText,
          html,
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        return NextResponse.json(
          { ok: false, delivered: false, provider: "resend", error: msg },
          { status: 500 }
        );
      }
      return NextResponse.json({ ok: true, delivered: true, provider: "resend" });
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          delivered: false,
          provider: "resend",
          error: err instanceof Error ? err.message : "Failed to send via Resend",
        },
        { status: 500 }
      );
    }
  }

  // 3. Belum ada kredensial email di .env.local -> tetap simpan backup lokal dan info ke client
  return NextResponse.json({
    ok: true,
    delivered: false,
    reason: "missing_email_config",
    targetEmail,
  });
}
