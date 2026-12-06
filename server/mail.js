/* Gửi email (mã OTP, xác nhận đơn hàng) qua SMTP, ví dụ Gmail với "Mật khẩu ứng dụng".
   Chưa cấu hình SMTP thì server chạy ở "chế độ thử": mã OTP được trả về để hiển thị trên màn hình. */
const nodemailer = require('nodemailer');

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
const enabled = !!(SMTP_HOST && SMTP_USER && SMTP_PASS);
const tr = enabled ? nodemailer.createTransport({ host: SMTP_HOST, port: +(SMTP_PORT || 465), secure: +(SMTP_PORT || 465) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } }) : null;
const from = MAIL_FROM || (SMTP_USER ? `Họa Vân <${SMTP_USER}>` : 'Họa Vân <no-reply@hoavan.vn>');

const wrap = (title, body) => `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#3A2418">
<h2 style="color:#A3402C;margin:0 0 12px">Họa Vân</h2><h3 style="margin:0 0 10px">${title}</h3>${body}
<p style="color:#8C5A3A;font-size:12px;margin-top:24px">Họa Vân — Đặc sản &amp; làng nghề Việt · Hotline/Zalo 0983 182 346 · hoavanvietnam@gmail.com</p></div>`;

async function send(to, subject, html) {
  if (!enabled) return false;
  await tr.sendMail({ from, to, subject, html });
  return true;
}
const sendOtp = (to, code, purpose) => send(to, `Mã xác minh Họa Vân: ${code}`, wrap(purpose === 'shop' ? 'Xác minh email mở shop' : purpose === 'reset' ? 'Đặt lại mật khẩu' : 'Xác minh tài khoản',
  `<p>Mã xác minh của bạn là:</p><p style="font-size:28px;letter-spacing:6px;font-weight:bold">${code}</p><p>Mã có hiệu lực trong 10 phút. Không chia sẻ mã này cho bất kỳ ai, kể cả nhân viên Họa Vân.</p>`));
const sendOrder = (to, grp, total, link) => send(to, `Họa Vân đã nhận đơn ${grp}`, wrap(`Cảm ơn bạn đã đặt hàng`,
  `<p>Đơn <b>${grp}</b> trị giá <b>${Number(total).toLocaleString('vi-VN')}₫</b> đã được ghi nhận.</p><p><a href="${link}">Theo dõi đơn hàng</a></p>`));

module.exports = { enabled, send, sendOtp, sendOrder };
