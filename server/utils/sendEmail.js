import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"Vaultix" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

export const verificationEmailTemplate = (name, url) => `
  <div style="max-width:600px;margin:0 auto;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background:#0f172a;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6,#a78bfa);padding:40px 32px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:28px;letter-spacing:-0.5px;">💰 Vaultix</h1>
      <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Expense Tracker Pro</p>
    </div>
    <div style="padding:32px;color:#e2e8f0;">
      <h2 style="color:#fff;margin:0 0 16px;font-size:22px;">Welcome, ${name}! 🎉</h2>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#94a3b8;">
        Thank you for joining Vaultix. Please verify your email to get started with managing your finances like a pro.
      </p>
      <div style="text-align:center;margin:32px 0;">
        <a href="${url}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-decoration:none;padding:14px 40px;border-radius:12px;font-weight:600;font-size:15px;">
          Verify Email Address
        </a>
      </div>
      <p style="margin:24px 0 0;font-size:13px;color:#64748b;text-align:center;">
        This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.
      </p>
    </div>
    <div style="padding:20px 32px;border-top:1px solid #1e293b;text-align:center;">
      <p style="margin:0;font-size:12px;color:#475569;">© ${new Date().getFullYear()} Vaultix. All rights reserved.</p>
    </div>
  </div>
`;

export const resetPasswordEmailTemplate = (name, url) => `
  <div style="max-width:600px;margin:0 auto;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background:#0f172a;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#ef4444,#f97316);padding:40px 32px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:28px;letter-spacing:-0.5px;">💰 Vaultix</h1>
      <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Password Reset</p>
    </div>
    <div style="padding:32px;color:#e2e8f0;">
      <h2 style="color:#fff;margin:0 0 16px;font-size:22px;">Reset Your Password</h2>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#94a3b8;">
        Hi ${name}, we received a request to reset your password. Click the button below to create a new one.
      </p>
      <div style="text-align:center;margin:32px 0;">
        <a href="${url}" style="display:inline-block;background:linear-gradient(135deg,#ef4444,#f97316);color:#fff;text-decoration:none;padding:14px 40px;border-radius:12px;font-weight:600;font-size:15px;">
          Reset Password
        </a>
      </div>
      <p style="margin:24px 0 0;font-size:13px;color:#64748b;text-align:center;">
        This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
      </p>
    </div>
    <div style="padding:20px 32px;border-top:1px solid #1e293b;text-align:center;">
      <p style="margin:0;font-size:12px;color:#475569;">© ${new Date().getFullYear()} Vaultix. All rights reserved.</p>
    </div>
  </div>
`;

export default sendEmail;
