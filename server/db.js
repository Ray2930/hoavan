/* Kết nối PostgreSQL và tạo bảng khi khởi động. */
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Thiếu biến môi trường DATABASE_URL (chuỗi kết nối PostgreSQL).');
  process.exit(1);
}
// Render và hầu hết dịch vụ cloud yêu cầu SSL; máy local (localhost, socket) thì không.
const local = /@(localhost|127\.0\.0\.1)|host=\/|^postgres:\/\/[^@]*@\/|\?host=/.test(url);
const pool = new Pool({ connectionString: url, ssl: local || process.env.PGSSL === 'off' ? false : { rejectUnauthorized: false }, max: 10 });

const q = (text, params) => pool.query(text, params);
const one = async (text, params) => (await pool.query(text, params)).rows[0] || null;
const all = async (text, params) => (await pool.query(text, params)).rows;

/** Chạy một hàm trong giao dịch; lỗi thì hoàn tác toàn bộ. */
async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn({ q: (t, p) => c.query(t, p), one: async (t, p) => (await c.query(t, p)).rows[0] || null, all: async (t, p) => (await c.query(t, p)).rows });
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

async function migrate() {
  await q(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
}

module.exports = { pool, q, one, all, tx, migrate };
