-- Họa Vân — cấu trúc cơ sở dữ liệu (PostgreSQL 14+).
-- Chạy lặp lại an toàn: mọi lệnh đều "IF NOT EXISTS".

-- Tài khoản: người mua, chủ shop và nhân viên quản trị dùng chung một bảng.
CREATE TABLE IF NOT EXISTS users (
  id          BIGSERIAL PRIMARY KEY,
  uid         TEXT UNIQUE NOT NULL,              -- mã công khai, ví dụ u_k3j9x2
  name        TEXT NOT NULL,
  name_norm   TEXT UNIQUE NOT NULL,              -- tên viết thường, bỏ dấu, để chống trùng
  email       TEXT UNIQUE,
  phone       TEXT,
  cc          TEXT DEFAULT '+84',
  pw_hash     TEXT,                              -- bcrypt; NULL nếu chỉ đăng nhập Google
  via         TEXT DEFAULT 'password',
  role        TEXT NOT NULL DEFAULT 'buyer',     -- buyer | admin
  admin_role  TEXT,                              -- super | ops | cs | mkt | fin (khi role = admin)
  admin_status TEXT DEFAULT 'active',
  totp_secret TEXT,                              -- khoá 2FA (ứng dụng xác thực)
  totp_on     BOOLEAN NOT NULL DEFAULT FALSE,
  pin_hash    TEXT,                              -- PIN 4 số mở khoá phiên quản trị
  mkt         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login  TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS sessions (
  token       TEXT PRIMARY KEY,                  -- sha256 của cookie, không lưu cookie gốc
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL,
  twofa_ok    BOOLEAN NOT NULL DEFAULT FALSE,
  pin_ok      BOOLEAN NOT NULL DEFAULT FALSE,
  last_seen   TIMESTAMPTZ NOT NULL DEFAULT now(),
  ua          TEXT
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

-- Mã OTP gửi qua email (đăng ký, mở shop, đặt lại mật khẩu).
CREATE TABLE IF NOT EXISTS otps (
  id          TEXT PRIMARY KEY,
  target      TEXT NOT NULL,
  purpose     TEXT NOT NULL,
  code_hash   TEXT NOT NULL,
  tries       INT NOT NULL DEFAULT 0,
  verified    BOOLEAN NOT NULL DEFAULT FALSE,
  data        JSONB NOT NULL DEFAULT '{}',
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Dữ liệu cá nhân của mỗi người mua: giỏ hàng, yêu thích, địa chỉ, voucher đã lưu, thông báo…
CREATE TABLE IF NOT EXISTS user_docs (
  user_id     BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data        JSONB NOT NULL DEFAULT '{}',
  gem         INT NOT NULL DEFAULT 0,            -- số Ngọc (điểm thưởng), chỉ server được đổi
  gem_log     JSONB NOT NULL DEFAULT '[]',
  gem_day     TEXT,
  gem_day_earned INT NOT NULL DEFAULT 0,
  used_vouchers JSONB NOT NULL DEFAULT '[]',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Shop do người bán đăng ký (shop mẫu trong danh mục do sàn quản lý, owner_id = NULL).
CREATE TABLE IF NOT EXISTS shops (
  id          TEXT PRIMARY KEY,
  owner_id    BIGINT REFERENCES users(id) ON DELETE SET NULL,
  account     JSONB NOT NULL,                    -- tên, tỉnh, loại hình… (công khai)
  kyc         TEXT NOT NULL DEFAULT 'pending',   -- pending | ok | rejected
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shops_owner ON shops(owner_id);

-- Dữ liệu vận hành của từng shop: phần công khai (giá, tồn kho, voucher, sản phẩm…) và phần riêng (hồ sơ, giấy tờ, ngân hàng…).
CREATE TABLE IF NOT EXISTS shop_docs (
  shop_id     TEXT PRIMARY KEY,
  pub         JSONB NOT NULL DEFAULT '{}',
  priv        JSONB NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Đơn hàng: mỗi shop trong một lần thanh toán là một đơn (cùng mã nhóm grp).
CREATE TABLE IF NOT EXISTS orders (
  id          TEXT PRIMARY KEY,
  grp         TEXT NOT NULL,
  buyer_id    BIGINT REFERENCES users(id) ON DELETE SET NULL,
  shop_id     TEXT NOT NULL,
  status      TEXT NOT NULL,
  paid        BOOLEAN NOT NULL DEFAULT FALSE,
  total       BIGINT NOT NULL,
  data        JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_buyer ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS orders_shop ON orders(shop_id);
CREATE INDEX IF NOT EXISTS orders_grp ON orders(grp);

-- Giao dịch thanh toán online (MoMo, VNPAY) và chuyển khoản.
CREATE TABLE IF NOT EXISTS payments (
  id          TEXT PRIMARY KEY,
  grp         TEXT NOT NULL,
  provider    TEXT NOT NULL,
  amount      BIGINT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',   -- pending | paid | failed | claimed
  request     JSONB NOT NULL DEFAULT '{}',
  response    JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payments_grp ON payments(grp);

-- Đánh giá sản phẩm (công khai).
CREATE TABLE IF NOT EXISTS reviews (
  id          TEXT PRIMARY KEY,
  pid         TEXT NOT NULL,
  shop_id     TEXT,
  user_id     BIGINT REFERENCES users(id) ON DELETE SET NULL,
  data        JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reviews_pid ON reviews(pid);

-- Hội thoại giữa một người mua và một shop.
CREATE TABLE IF NOT EXISTS threads (
  id          TEXT PRIMARY KEY,                  -- uid người mua | mã shop
  buyer_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  shop_id     TEXT NOT NULL,
  msgs        JSONB NOT NULL DEFAULT '[]',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS threads_shop ON threads(shop_id);

-- Dữ liệu vận hành của sàn: phần công khai (kiểm duyệt, KYC, banner…) và phần riêng (tranh chấp, chi trả, nhật ký…).
CREATE TABLE IF NOT EXISTS admin_doc (
  id          INT PRIMARY KEY DEFAULT 1,
  pub         JSONB NOT NULL DEFAULT '{}',
  priv        JSONB NOT NULL DEFAULT '{}',
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (id = 1)
);
INSERT INTO admin_doc (id) VALUES (1) ON CONFLICT DO NOTHING;

-- Các danh sách khác: yêu cầu hỗ trợ, đặt lịch trải nghiệm, đơn dịch vụ người bán, bài blog gửi lên, lượt click tiếp thị liên kết.
CREATE TABLE IF NOT EXISTS items (
  coll        TEXT NOT NULL,
  id          TEXT NOT NULL,
  user_id     BIGINT REFERENCES users(id) ON DELETE SET NULL,
  shop_id     TEXT,
  data        JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (coll, id)
);
CREATE INDEX IF NOT EXISTS items_user ON items(coll, user_id);
CREATE INDEX IF NOT EXISTS items_shop ON items(coll, shop_id);

-- Ảnh và tệp tải lên (ảnh sản phẩm, logo, giấy tờ KYC, ảnh trong tin nhắn…).
CREATE TABLE IF NOT EXISTS files (
  id          TEXT PRIMARY KEY,
  owner_id    BIGINT REFERENCES users(id) ON DELETE SET NULL,
  scope       TEXT NOT NULL DEFAULT 'public',    -- public | shop:<id> (chỉ chủ shop và quản trị xem được)
  mime        TEXT NOT NULL,
  bytes       BYTEA NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Nhật ký thao tác quan trọng (bảo mật, tiền, quyền).
CREATE TABLE IF NOT EXISTS audit (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT,
  who         TEXT,
  action      TEXT NOT NULL,
  detail      JSONB NOT NULL DEFAULT '{}',
  at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
