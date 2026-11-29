import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

let transporter = null;

function ensureEnvLoaded() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    try {
      const __dirname = path.dirname(fileURLToPath(import.meta.url));
      const envPath = path.resolve(__dirname, '../../.env');
      if (typeof process.loadEnvFile === 'function') {
        process.loadEnvFile(envPath);
      }
    } catch (_) {}
  }
}

function getTransporter() {
  ensureEnvLoaded();
  const emailUser = process.env.EMAIL_USER || 'mehedihasan958327@gmail.com';
  const rawPass = process.env.EMAIL_PASS || 'zdes ievg hnuu pkjw';
  const emailPass = rawPass.replace(/[\s\r\n]+/g, '');

  if (!emailUser || !emailPass) {
    console.warn('[Email Service] Email credentials (EMAIL_USER / EMAIL_PASS) not configured. Skipping email dispatch.');
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });
  }

  return transporter;
}

export async function sendContactNotification({ name, email, subject, message }) {
  const emailUser = process.env.EMAIL_USER || 'mehedihasan958327@gmail.com';
  const recipient = process.env.CONTACT_RECEIVER_EMAIL || emailUser || 'mehedihasan958327@gmail.com';

  const mailer = getTransporter();
  if (!mailer) {
    console.warn('[Email Service] Email credentials (EMAIL_USER / EMAIL_PASS) not configured. Skipping email dispatch.');
    return { sent: false, reason: 'unconfigured' };
  }

  const mailOptions = {
    from: `"Developer Mehedi Portfolio" <${emailUser}>`,
    to: recipient,
    replyTo: email,
    subject: `[Portfolio Inquiry] ${subject} - from ${name}`,
    text: `
New client inquiry received from your portfolio website:

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
    `.trim(),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px; background-color: #ffffff;">
        <div style="padding-bottom: 16px; border-bottom: 3px solid #00f0ff;">
          <h2 style="margin: 0; font-size: 20px; color: #111827;">New Client Inquiry</h2>
          <p style="margin: 4px 0 0; font-size: 13px; color: #6b7280;">Received via Developer Mehedi Portfolio Website</p>
        </div>
        
        <div style="margin-top: 20px; font-size: 14px; line-height: 1.6; color: #374151;">
          <p style="margin: 8px 0;"><strong>Name:</strong> ${name}</p>
          <p style="margin: 8px 0;"><strong>Email:</strong> <a href="mailto:${email}" style="color: #0284c7; text-decoration: underline;">${email}</a></p>
          <p style="margin: 8px 0;"><strong>Subject:</strong> ${subject}</p>
        </div>

        <div style="margin-top: 24px; padding: 16px; background-color: #f9fafb; border-radius: 12px; border-left: 4px solid #00f0ff;">
          <h4 style="margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #4b5563;">Message Details:</h4>
          <div style="white-space: pre-wrap; font-size: 14px; color: #1f2937; line-height: 1.6;">${message}</div>
        </div>

        <div style="margin-top: 24px; font-size: 12px; color: #9ca3af; text-align: center; border-top: 1px solid #f3f4f6; padding-top: 16px;">
          Reply directly to this email to reply to <strong>${name}</strong> (${email}).
        </div>
      </div>
    `,
  };

  try {
    const info = await mailer.sendMail(mailOptions);
    console.log('[Email Service] Inquiry notification email dispatched successfully:', info.messageId);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[Email Service] Failed to send email notification:', err.message);
    return { sent: false, error: err.message };
  }
}
