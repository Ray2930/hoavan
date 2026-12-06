/* Danh mục gốc của sàn (sản phẩm, shop mẫu, tỉnh thành) — đọc từ site/js/data.js để server và giao diện dùng chung một nguồn. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const file = path.join(__dirname, '..', 'site', 'js', 'data.js');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx, { filename: 'data.js' });
const D = ctx.window.HG;

const products = new Map(D.products.map(p => [p.id, p]));
const shops = new Map(D.shops.map(s => [s.id, s]));

module.exports = { D, products, shops };
