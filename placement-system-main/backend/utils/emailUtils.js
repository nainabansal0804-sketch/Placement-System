/**
 * Email utility — wraps nodemailer.
 * Configure SMTP in .env:
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
 * If env vars are missing, emails are silently skipped (dev mode).
 */

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  try {
    const nodemailer = require('nodemailer');
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
      console.log('[Email] SMTP not configured — emails disabled.');
      return null;
    }
    transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST,
      port:   Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    await transporter.verify();
    console.log('[Email] SMTP connected.');
    return transporter;
  } catch (err) {
    console.warn('[Email] SMTP connection failed:', err.message, '— emails disabled.');
    return null;
  }
};

/**
 * sendMail({ to, subject, html })
 * Returns true on success, false on skip/failure.
 */
const sendMail = async ({ to, subject, html }) => {
  try {
    const t = await getTransporter();
    if (!t) return false;
    await t.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to, subject, html,
    });
    console.log(`[Email] Sent "${subject}" → ${to}`);
    return true;
  } catch (err) {
    console.error('[Email] Send failed:', err.message);
    return false;
  }
};

/* ── Templates ── */
const companyApprovalEmail = ({ companyName, hrName, hrEmail, collegeName }) => ({
  to:      hrEmail,
  subject: `Company Registration Approved — ${collegeName || 'Placement Connect'}`,
  html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
  body { font-family: 'Inter', Arial, sans-serif; background:#F8FAFC; margin:0; padding:0; }
  .wrap { max-width:560px; margin:40px auto; background:#fff; border-radius:12px; overflow:hidden; box-shadow:0 4px 20px rgba(15,23,42,.08); }
  .head { background:linear-gradient(135deg,#0F172A 0%,#1E3A8A 60%,#2563EB 100%); padding:28px 36px; }
  .head h1 { font-size:22px; color:#F5FF00; margin:0; font-style:italic; }
  .head p  { color:rgba(255,255,255,.6); font-size:13px; margin:6px 0 0; }
  .body { padding:32px 36px; }
  .body p  { font-size:14px; color:#334155; line-height:1.7; margin:0 0 16px; }
  .pill { display:inline-block; background:#F0FDF4; border:1px solid #BBF7D0; color:#16A34A; padding:4px 14px; border-radius:4px; font-size:12px; font-weight:700; letter-spacing:.04em; text-transform:uppercase; }
  .btn  { display:inline-block; background:#2563EB; color:#fff; padding:12px 24px; border-radius:6px; text-decoration:none; font-size:14px; font-weight:600; margin-top:8px; }
  .footer { padding:18px 36px; border-top:1px solid #E2E8F0; font-size:11px; color:#94A3B8; text-align:center; }
</style></head>
<body>
<div class="wrap">
  <div class="head">
    <h1>Placement Connect</h1>
    <p>${collegeName || 'IIMT College of Engineering'}</p>
  </div>
  <div class="body">
    <p>Dear ${hrName || 'HR Team'},</p>
    <p>We are pleased to inform you that <strong>${companyName}</strong>'s registration on the <strong>Placement Connect</strong> portal has been reviewed and approved by our placement coordinator.</p>
    <p><span class="pill">Approved</span></p>
    <p>You can now log in to the portal and:</p>
    <ul style="font-size:14px;color:#334155;line-height:2;padding-left:20px;">
      <li>Post job descriptions for various roles</li>
      <li>Review and shortlist student applications</li>
      <li>Schedule interview rounds</li>
      <li>Issue offer letters to selected students</li>
    </ul>
    <p>Please log in to the portal to get started.</p>
    <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login" class="btn">Login to Portal →</a>
  </div>
  <div class="footer">Placement Connect · ${collegeName || 'IIMT College of Engineering'} · Greater Noida</div>
</div>
</body>
</html>`,
});

module.exports = { sendMail, companyApprovalEmail };
