export function verifyEmailTemplate(data: {
  firstName: string;
  code: string;
}): { html: string; text: string } {
  const firstName = data.firstName.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
  // Separate text nodes prevent mail clients from turning the number into a phone link.
  const codeDigits = [...data.code].map((digit) => `<span>${digit}</span>`).join('');
  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background-color:#f5faf8;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr><td align="center">
      <table width="100%" style="max-width:520px;background:#fff;border:1px solid #dce9e5;border-radius:16px;overflow:hidden;">
        <tr><td style="background:#173a3b;padding:26px 32px;">
          <strong style="color:#fff;font-size:22px;letter-spacing:-0.03em;">Task<span style="color:#83ded2;">Forge</span></strong>
        </td></tr>
        <tr><td style="padding:36px 32px;">
          <p style="color:#183537;font-size:16px;line-height:1.6;margin:0 0 18px;">Hi ${firstName},</p>
          <h1 style="color:#173a3b;font-size:28px;line-height:1.2;letter-spacing:-0.03em;margin:0 0 12px;">Verify your email</h1>
          <p style="color:#506766;font-size:15px;line-height:1.6;margin:0 0 24px;">Enter this code in TaskForge to activate your workspace.</p>
          <p style="color:#173a3b;background:#edf7f4;border-radius:10px;padding:18px 22px;font-size:30px;letter-spacing:0.2em;font-weight:700;text-align:center;margin:0 0 24px;user-select:all;-webkit-user-select:all;">${codeDigits}</p>
          <p style="color:#728480;font-size:13px;line-height:1.6;margin:0;">The code expires in 24 hours. If you didn’t create a TaskForge account, you can ignore this message.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  const text = `Hi ${data.firstName},\n\nYour TaskForge verification code is ${data.code}.\n\nEnter it on the check-email page.\n\nThe code expires in 24 hours. If you didn't create an account, ignore this message.`;
  return { html, text };
}
