# Họa Vân — sàn đặc sản OCOP & sản phẩm làng nghề Việt

Sàn thương mại điện tử 3 kênh: **người mua**, **người bán** (Kênh Người Bán) và **quản trị sàn**, giao diện 6 ngôn ngữ.

## Kiến trúc

```
Trình duyệt ──► Node.js (Express) ──► PostgreSQL
   site/          server/              bảng users, orders, shops, reviews…
```

- `site/` — giao diện (HTML/CSS/JS thuần, không cần build). `js/sync.js` nối giao diện với máy chủ.
- `server/` — API và phục vụ giao diện:
  - `index.js` — các đường dẫn API, bảo mật chung (chống CSRF, giới hạn số lần thử).
  - `auth.js` — mật khẩu bcrypt, phiên đăng nhập bằng cookie HttpOnly, OTP qua email, 2FA (TOTP), PIN quản trị.
  - `state.js` — đọc/ghi dữ liệu theo quyền: người mua chỉ thấy dữ liệu của mình, chủ shop thấy shop mình, quản trị thấy tất cả.
  - `pricing.js` — **server tự tính tiền** (giá, voucher, phí ship, Ngọc), không tin con số trình duyệt gửi lên.
  - `orders.js` — đặt hàng (trừ kho trong giao dịch, chống bán quá số lượng), thanh toán.
  - `pay.js` — MoMo, VNPAY, VietQR.
  - `schema.sql` — cấu trúc cơ sở dữ liệu (tự tạo khi khởi động).
- `srcdata/` + `tools/build.cjs` — nguồn dữ liệu danh mục & bản dịch; chạy `npm run build:data` để tạo lại `site/js/data.js`.
- `test/api.test.js` — kiểm thử đầu-cuối (đăng ký → đặt hàng → mở shop → quản trị duyệt → bán).

Khi mở `site/index.html` mà không có máy chủ (ví dụ bản xem trước tĩnh), giao diện tự chạy ở chế độ demo lưu trong trình duyệt.

## Chạy ở máy cá nhân

```bash
npm install
cp .env.example .env        # điền DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD
npm start                   # mở http://localhost:3000
```

## Triển khai (Render)

File `render.yaml` mô tả đầy đủ: 1 web service + 1 PostgreSQL ở Singapore. Đẩy code lên GitHub, mỗi lần đẩy Render tự triển khai lại.

### Cấu hình (biến môi trường)

| Biến | Ý nghĩa |
|---|---|
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL (Render tự điền) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Tài khoản quản trị cấp cao, tạo ở lần chạy đầu |
| `DEMO_DATA` | `1` = hiện dữ liệu mẫu cho bản trình diễn; `0` = sàn thật |
| `SMTP_*` | Gửi email OTP (chưa điền: mã hiện trên màn hình — chế độ thử) |
| `MOMO_*` | Để trống = sandbox công khai của MoMo; có hợp đồng thì điền khoá thật và đổi `MOMO_ENDPOINT` |
| `VNPAY_*` | Đăng ký sandbox: https://sandbox.vnpayment.vn/devreg/ |
| `BANK_*` | Tài khoản nhận chuyển khoản VietQR (quản trị xác nhận tiền về trong mục Đơn hàng) |
| `GOOGLE_CLIENT_ID` | Bật đăng nhập Google |

### Gắn tên miền riêng

Render Dashboard → service **hoavan** → Settings → Custom Domains → thêm tên miền, rồi trỏ DNS theo hướng dẫn hiển thị (bản ghi CNAME hoặc A). Render tự cấp chứng chỉ HTTPS.

## Quản trị lần đầu

1. Vào `/#admin`, đăng nhập bằng `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Quét mã QR bằng Google Authenticator / Microsoft Authenticator, nhập mã 6 số.
3. Tạo PIN 4 số. Từ đây có thể tạo tài khoản cho nhân viên (mục Phân quyền).

## Bảo mật đã có

Mật khẩu băm bcrypt · cookie phiên HttpOnly + SameSite · chống CSRF bằng header riêng · giới hạn số lần đăng nhập/OTP/PIN · quản trị bắt buộc 2FA + PIN, tự khoá sau 5 phút không thao tác · giấy tờ KYC chỉ chủ shop và quản trị xem được · server kiểm tra quyền trên từng thay đổi · giá và tồn kho do server quyết định.
