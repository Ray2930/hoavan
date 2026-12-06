// Blog Họa Vân — bài do Ban biên tập (admin) đăng cho từng tỉnh/thành đang có sản phẩm.
// Tiêu đề & tóm tắt: 5 ngôn ngữ [vi,en,zh,ko,ru]; thân bài: vi + en (ngôn ngữ khác hiển thị bản tiếng Anh).
// Sản phẩm phụ kiện du lịch: shop đối tác Phukiendulich.vn trên Shopee (affiliate, đã đồng ý hợp tác).
const AFF = {
  '28965573782':{n:'Tag hành lý da PU chống nước',p:27440},
  '26655422024':{n:'Dây đai vali chống thất lạc',p:38000},
  '27555424501':{n:'Dây đai vali chữ thập có khóa số 3 trong 1',p:66600},
  '25083728435':{n:'Bọc bánh xe vali silicon giảm ồn',p:21560},
  '24883735706':{n:'Thảm picnic chống thấm gấp gọn',p:49000},
  '27455631291':{n:'Set 3 chai chiết mỹ phẩm 60ml',p:18000},
  '26305803393':{n:'Bọc vali chống trầy, chống thấm',p:42000},
  '26155624508':{n:'Bộ chiết mỹ phẩm du lịch 10 món',p:60300},
  '29156087649':{n:'Túi hút chân không đựng quần áo',p:25000},
  '29905484448':{n:'Khăn tắm nén du lịch (6 viên)',p:19000},
  '29555497260':{n:'Vỏ bọc hộ chiếu trong suốt chống nước',p:29000},
  '26405631303':{n:'Túi rút đựng giày dép chống nước',p:16000},
  '22364785385':{n:'Cuộn dây dù Paracord 10m',p:17000},
  '28755719505':{n:'Túi đựng đồ lót du lịch chống nước',p:58500},
  '25183595247':{n:'Móc khóa carabiner chữ D có khóa ren',p:19000},
  '27855484934':{n:'Cân hành lý điện tử cầm tay 50kg',p:80100},
  '27955733467':{n:'Túi mỹ phẩm cuộn 4 trong 1',p:70200},
  '27405925147':{n:'Còi khẩn cấp SOS dã ngoại',p:17000},
  '24533732125':{n:'Dây đai vali có khóa số + tag hành lý',p:38000}
};
const P = (pl, d, cover, t, s, vi, en, aff) => ({id:'b-'+pl, pl, d, cover, t, s, body:{vi, en}, aff, by:'admin'});
const posts = [
P('hn','2026-11-02','B_hn',['Hà Nội 3 ngày: hồ, phố cổ và quà Hàng Đường','Hanoi in 3 days: lakes, Old Quarter and Hàng Đường treats','河内三日：湖泊、古街与行唐街小吃','하노이 3일: 호수, 구시가지, 항드엉 간식','Ханой за 3 дня: озёра, Старый квартал и сладости Хангдыонг'],
 ['Đi bộ quanh Hoàn Kiếm sáng sớm, ăn phở, rồi mang ô mai về làm quà.','Walk Hoàn Kiếm at dawn, eat phở, bring ô mai home.','清晨环湖散步，吃河粉，带话梅回家。','새벽 호안끼엠 산책, 쌀국수, 오마이 선물.','Прогулка у озера Хоанкьем, фо и омай в подарок.'],
 `Hà Nội đẹp nhất vào sáng sớm, khi người dân tập thể dục quanh hồ Hoàn Kiếm và hàng quà sáng vừa dọn ra.
## Nên đi
- **Hồ Hoàn Kiếm – đền Ngọc Sơn**: đi bộ một vòng hồ khoảng 30 phút; cuối tuần phố đi bộ mở từ tối thứ Sáu.
- **Văn Miếu – Quốc Tử Giám**: trường đại học đầu tiên của Việt Nam, đến trước 9 giờ để tránh đông.
- **Làng gốm Bát Tràng**: cách trung tâm khoảng 15 km, có thể tự nặn gốm trong 1–2 giờ.
## Ăn gì, ở đâu
- Phở bò ở các quán lâu năm phố Bát Đàn, Lý Quốc Sư (xếp hàng buổi sáng).
- Bún chả quanh phố Hàng Mành, Lê Văn Hưu vào buổi trưa.
- Ô mai, mứt ở phố Hàng Đường – mua loại có nhãn, hạn dùng rõ ràng.
## Mẹo
Mùa đông Hà Nội có thể xuống 10–12°C, mang áo khoác mỏng và giày đi bộ êm.`,
 `Hanoi is at its best early in the morning, when locals exercise around Hoàn Kiếm Lake and breakfast stalls open.
## Where to go
- **Hoàn Kiếm Lake & Ngọc Sơn Temple**: a full loop takes about 30 minutes; the walking street opens from Friday evening.
- **Temple of Literature**: Vietnam's first university — arrive before 9 am.
- **Bát Tràng pottery village**: about 15 km from the centre; try making your own piece in 1–2 hours.
## What to eat
- Beef phở at long-running shops on Bát Đàn and Lý Quốc Sư streets.
- Bún chả around Hàng Mành and Lê Văn Hưu at lunchtime.
- Ô mai and candied fruit on Hàng Đường — choose labelled packs with clear expiry dates.
## Tip
Winter can drop to 10–12°C: bring a light jacket and comfortable walking shoes.`,
 ['26655422024','28965573782','27455631291','27855484934']),
P('hp','2026-11-04','C_hp',['Hải Phòng: bánh đa cua, Nhà hát Lớn và Đồ Sơn','Hai Phong: crab noodle soup, Opera House and Đồ Sơn','海防：蟹汤粉、大剧院与涂山','하이퐁: 게국수, 오페라하우스, 도선','Хайфон: суп с крабом, Оперный театр и Дошон'],
 ['Thành phố cảng với bánh đa đỏ, kiến trúc Pháp và biển gần trung tâm.','Port city of red rice noodles, French buildings and nearby beaches.','港口城市：红米粉、法式建筑与近郊海滩。','붉은 쌀국수, 프랑스 건축, 가까운 해변의 항구 도시.','Портовый город: красная лапша, французская архитектура, пляжи.'],
 `Hải Phòng nhịp nhanh, thẳng thắn và ăn rất ngon.
## Nên đi
- **Nhà hát Lớn Hải Phòng**: công trình kiến trúc Pháp đầu thế kỷ 20 giữa trung tâm.
- **Đồ Sơn**: bãi biển và đồi thông cách trung tâm khoảng 20 km.
- **Cát Bà – vịnh Lan Hạ**: đi tàu cao tốc từ bến Bính, nên đi 2 ngày 1 đêm.
## Ăn gì
- Bánh đa cua: nước dùng riêu cua, bánh đa đỏ, ăn sáng ở các quán phố Lê Lợi, Cầu Đất.
- Bánh mì que cay – món ăn vặt mang về được.
## Mẹo
Mua bánh đa khô loại đóng gói hút ẩm nếu mang đi xa.`,
 `Hai Phong is fast, frank and delicious.
## Where to go
- **Hai Phong Opera House**: early-20th-century French architecture in the city centre.
- **Đồ Sơn**: beaches and pine hills about 20 km from the centre.
- **Cát Bà – Lan Hạ Bay**: speedboat from Bính pier; 2 days 1 night is ideal.
## What to eat
- Bánh đa cua: crab broth with red rice noodles — a breakfast staple on Lê Lợi and Cầu Đất.
- Spicy stick bread, an easy take-away snack.
## Tip
Choose moisture-sealed packs of dried noodles if you carry them far.`,
 ['29555497260','26405631303','24883735706']),
P('qn','2026-11-06','C_qn',['Hạ Long – Quảng Ninh: vịnh đá vôi và chả mực giã tay','Ha Long – Quang Ninh: limestone bay and hand-pounded squid cakes','下龙—广宁：石灰岩海湾与手打墨鱼饼','하롱-꽝닌: 석회암 만과 손으로 빻은 오징어 어묵','Халонг: известняковая бухта и котлеты из кальмара'],
 ['Ngủ đêm trên vịnh, chèo kayak và ăn chả mực đúng vị.','Sleep on the bay, kayak, and eat real squid cakes.','夜宿海湾、划皮划艇、尝正宗墨鱼饼。','만 위에서 1박, 카약, 진짜 오징어 어묵.','Ночь в бухте, каяк и настоящие котлеты из кальмара.'],
 `Vịnh Hạ Long là Di sản thiên nhiên thế giới với gần 2.000 đảo đá vôi.
## Nên đi
- **Du thuyền vịnh Hạ Long**: tuyến hang Sửng Sốt – Ti Tốp phổ biến nhất.
- **Chèo kayak hang Luồn**: nước lặng, hợp người mới.
- **Yên Tử**: núi thiêng Phật giáo Trúc Lâm, đi cáp treo hoặc leo bộ.
## Ăn gì
- Chả mực giã tay: miếng chả dai, thơm, ăn với xôi trắng.
- Sá sùng khô Vân Đồn – nấu nước dùng phở rất ngọt.
## Mẹo
Mang túi chống nước cho điện thoại khi lên kayak.`,
 `Ha Long Bay is a World Natural Heritage site with nearly 2,000 limestone islands.
## Where to go
- **Bay cruise**: the Sửng Sốt Cave – Ti Tốp route is the most popular.
- **Kayaking at Luồn Cave**: calm water, good for beginners.
- **Yên Tử**: sacred Trúc Lâm Buddhist mountain, by cable car or on foot.
## What to eat
- Hand-pounded squid cake, chewy and fragrant, with sticky rice.
- Dried peanut worms from Vân Đồn — a sweet broth for phở.
## Tip
Bring a waterproof pouch for your phone when kayaking.`,
 ['28755719505','29905484448','25183595247','26405631303']),
P('nb','2026-11-08','C_nb',['Ninh Bình: Tràng An, Hang Múa và cơm cháy','Ninh Binh: Tràng An, Múa Cave and crispy rice','宁平：长安、舞洞与锅巴','닌빈: 짱안, 무아 동굴, 누룽지','Ниньбинь: Чанган, пещера Муа и рисовые хлебцы'],
 ['“Hạ Long trên cạn” với thuyền nan, ruộng lúa và đặc sản cơm cháy.','“Ha Long on land” with rowing boats, rice fields and crispy rice.','“陆上下龙”：小船、稻田与锅巴。','“육지의 하롱”: 나룻배, 논, 누룽지.','«Халонг на суше»: лодки, рисовые поля, хлебцы.'],
 `Quần thể danh thắng Tràng An là di sản thế giới kép (văn hoá và thiên nhiên).
## Nên đi
- **Tràng An**: đi thuyền khoảng 2–3 giờ qua các hang nước.
- **Hang Múa**: leo khoảng 500 bậc đá để ngắm toàn cảnh Tam Cốc.
- **Cố đô Hoa Lư**: đền vua Đinh, vua Lê.
## Ăn gì
- Cơm cháy chà bông – giòn, mang về được lâu.
- Dê núi tái chanh ở các nhà hàng quanh Tràng An.
## Mẹo
Mùa lúa chín Tam Cốc vào khoảng cuối tháng 5 – đầu tháng 6.`,
 `The Tràng An Landscape Complex is a mixed World Heritage site (cultural and natural).
## Where to go
- **Tràng An**: a 2–3 hour boat ride through water caves.
- **Múa Cave**: about 500 stone steps to a view over Tam Cốc.
- **Hoa Lư ancient capital**: temples of kings Đinh and Lê.
## What to eat
- Crispy rice with pork floss — crunchy and keeps well.
- Mountain goat with lime around Tràng An.
## Tip
Tam Cốc's golden rice season is around late May to early June.`,
 ['24883735706','27405925147','29905484448']),
P('lc','2026-11-10','B_lc',['Sa Pa – Lào Cai: ruộng bậc thang, chợ phiên và chè Shan tuyết','Sa Pa – Lao Cai: terraces, ethnic markets and Shan tuyết tea','沙坝—老街：梯田、集市与雪山茶','사파-라오까이: 계단식 논, 장터, 산뚜옛 차','Сапа: террасы, базары и чай шан-туйет'],
 ['Trek bản Cát Cát, chợ Bắc Hà và học nhuộm chàm cùng người Dao đỏ.','Trek to Cát Cát, visit Bắc Hà market, learn indigo dyeing.','徒步猫猫村、北河集市、学蓝靛染。','깟깟 트레킹, 박하 장터, 쪽염색 체험.','Треккинг в Каткат, рынок Бакха, крашение индиго.'],
 `Sa Pa nằm ở độ cao khoảng 1.600 m, thời tiết đổi nhanh trong ngày.
## Nên đi
- **Bản Cát Cát – Tả Van**: trek nhẹ 3–4 giờ qua ruộng bậc thang.
- **Fansipan**: nóc nhà Đông Dương, đi cáp treo hoặc leo 2 ngày.
- **Chợ phiên Bắc Hà (Chủ nhật)**: thổ cẩm, ngựa thồ, thắng cố.
## Ăn gì
- Lẩu cá hồi, cá tầm nuôi nước lạnh.
- Thắng cố, mèn mén ở chợ phiên.
## Mẹo
Mang dây dù, túi hút chân không để gọn áo ấm; đường trek trơn sau mưa.`,
 `Sa Pa sits at about 1,600 m and its weather changes fast.
## Where to go
- **Cát Cát – Tả Van**: an easy 3–4 hour trek through terraces.
- **Fansipan**: the roof of Indochina, by cable car or a 2-day climb.
- **Bắc Hà Sunday market**: brocade, pack horses, thắng cố stew.
## What to eat
- Hotpot with cold-water salmon or sturgeon.
- Thắng cố and mèn mén corn at the market.
## Tip
Pack paracord and vacuum bags for warm clothes; trails are slippery after rain.`,
 ['22364785385','29156087649','27405925147','25183595247']),
P('hue','2026-11-12','C_hue',['Huế: Đại Nội, lăng tẩm và mè xửng','Hue: Imperial City, royal tombs and sesame candy','顺化：皇城、陵寝与芝麻糖','후에: 왕궁, 황릉, 깨엿','Хюэ: Императорский город, гробницы и кунжутные конфеты'],
 ['Một ngày trong kinh thành xưa, chiều trên sông Hương và quà mè xửng.','A day in the old citadel, an afternoon on the Perfume River.','古城一日，香江黄昏，芝麻糖作礼。','옛 성에서 하루, 흐엉강의 오후.','День в цитадели, вечер на Ароматной реке.'],
 `Huế là kinh đô triều Nguyễn (1802–1945), nhịp sống chậm và tinh tế.
## Nên đi
- **Đại Nội**: dành ít nhất nửa ngày, vé có thể mua kèm lăng tẩm.
- **Lăng Khải Định, Tự Đức**: mỗi lăng một phong cách kiến trúc.
- **Chùa Thiên Mụ**: đi thuyền rồng trên sông Hương lúc chiều.
## Ăn gì
- Bún bò Huế buổi sáng; cơm hến; các loại bánh bèo, nậm, lọc.
- Mè xửng, tôm chua – quà mang về.
## Mẹo
Mùa mưa Huế (tháng 9–12) nên mang áo mưa gọn và túi chống nước.`,
 `Huế was the Nguyễn dynasty capital (1802–1945) — slow-paced and refined.
## Where to go
- **Imperial City**: allow at least half a day; combined tickets include tombs.
- **Khải Định and Tự Đức tombs**: each with its own architecture.
- **Thiên Mụ Pagoda**: take a dragon boat on the Perfume River in the afternoon.
## What to eat
- Bún bò Huế for breakfast, cơm hến, and steamed rice cakes.
- Sesame candy and sour shrimp to take home.
## Tip
In the rainy season (Sep–Dec) bring a compact raincoat and waterproof bags.`,
 ['28755719505','29555497260','26405631303']),
P('dn','2026-11-14','B_dn',['Đà Nẵng – Hội An: đèn lồng, mì Quảng và gốm Thanh Hà','Da Nang – Hoi An: lanterns, mì Quảng and Thanh Hà pottery','岘港—会安：灯笼、广南面与青河陶','다낭-호이안: 등불, 미꽝, 타잉하 도자기','Дананг – Хойан: фонари, ми куанг и керамика Тханьха'],
 ['Phố cổ Hội An đêm rằm, làng gốm Thanh Hà và biển Mỹ Khê.','Hội An by full moon, Thanh Hà pottery and Mỹ Khê beach.','满月会安古镇、青河陶村与美溪海滩。','보름밤 호이안, 타잉하 도자기, 미케 해변.','Хойан в полнолуние, керамика и пляж Микхе.'],
 `Phố cổ Hội An là Di sản văn hoá thế giới, cách Đà Nẵng khoảng 30 km.
## Nên đi
- **Phố cổ Hội An**: tối 14 âm lịch tắt đèn điện, thắp đèn lồng.
- **Làng gốm Thanh Hà**: xem thợ chuốt gốm, tự làm một chiếc chén nhỏ.
- **Bán đảo Sơn Trà – biển Mỹ Khê**: bình minh trên biển.
## Ăn gì
- Mì Quảng, cao lầu, bánh mì Hội An.
- Hải sản ở các quán ven biển Đà Nẵng (hỏi giá trước khi gọi).
## Mẹo
Đèn lồng lụa gấp gọn được, nên chọn loại có túi đựng để mang lên máy bay.`,
 `Hội An Ancient Town is a World Cultural Heritage site, about 30 km from Da Nang.
## Where to go
- **Hội An Old Town**: on the 14th lunar day electric lights go off and lanterns glow.
- **Thanh Hà pottery village**: watch potters throw and make a small cup.
- **Sơn Trà peninsula – Mỹ Khê beach**: sunrise over the sea.
## What to eat
- Mì Quảng, cao lầu and Hội An bánh mì.
- Seafood at Da Nang beach eateries (ask prices first).
## Tip
Silk lanterns fold flat — pick one with a carry bag for flights.`,
 ['26305803393','28965573782','25083728435','26155624508']),
P('kh','2026-11-16','C_kh',['Nha Trang – Khánh Hoà: yến sào và đảo xanh','Nha Trang – Khanh Hoa: bird\'s nest and green islands','芽庄—庆和：燕窝与海岛','나트랑-칸호아: 제비집과 섬','Нячанг: ласточкины гнёзда и острова'],
 ['Lặn ngắm san hô Hòn Mun, tắm bùn khoáng và mua yến đúng chuẩn.','Snorkel at Hòn Mun, mud baths, and buy certified bird\'s nest.','木岛浮潜、泥浆浴、选购认证燕窝。','혼문 스노클링, 머드 온천, 인증 제비집.','Снорклинг у Хонмун, грязевые ванны, сертифицированные гнёзда.'],
 `Khánh Hoà nổi tiếng với vịnh Nha Trang và nghề khai thác yến sào trên đảo.
## Nên đi
- **Hòn Mun**: khu bảo tồn biển, nước trong nhất vào tháng 3–8.
- **Tháp Bà Ponagar**: quần thể tháp Chăm cổ.
- **Vịnh Ninh Vân, Hòn Bà**: nghỉ dưỡng yên tĩnh.
## Ăn gì
- Bún chả cá, nem nướng Ninh Hoà.
- Yến sào: chọn sản phẩm có tem truy xuất, nguồn gốc đảo.
## Mẹo
Mang túi chống nước và kem chống nắng thân thiện rạn san hô.`,
 `Khánh Hoà is known for Nha Trang Bay and island bird's-nest harvesting.
## Where to go
- **Hòn Mun**: a marine reserve, clearest water March–August.
- **Ponagar Towers**: ancient Cham temples.
- **Ninh Vân Bay, Hòn Bà**: quiet retreats.
## What to eat
- Fish-cake noodle soup and Ninh Hoà grilled pork rolls.
- Bird's nest: choose products with traceability stamps and island origin.
## Tip
Bring a waterproof bag and reef-safe sunscreen.`,
 ['28755719505','24883735706','27455631291']),
P('ld','2026-11-18','C_ld',['Đà Lạt – Lâm Đồng: đồi chè, atisô và cà phê Cầu Đất','Da Lat – Lam Dong: tea hills, artichokes and Cầu Đất coffee','大叻—林同：茶山、朝鲜蓟与咖啡','달랏-럼동: 차밭, 아티초크, 커피','Далат: чайные холмы, артишоки, кофе'],
 ['Sương sớm hồ Xuân Hương, đồi chè Cầu Đất và trà atisô.','Morning mist on Xuân Hương Lake and Cầu Đất tea hills.','春香湖晨雾、Cầu Đất茶山与朝鲜蓟茶。','쑤언흐엉 호수 아침 안개와 꺼우덧 차밭.','Утренний туман над озером и чайные холмы.'],
 `Đà Lạt ở độ cao khoảng 1.500 m, mát quanh năm.
## Nên đi
- **Hồ Xuân Hương – chợ Đà Lạt**: dạo sáng sớm, chợ đêm buổi tối.
- **Đồi chè Cầu Đất**: cách trung tâm khoảng 25 km, đẹp nhất lúc bình minh.
- **Thung lũng Tình Yêu, hồ Tuyền Lâm**: đạp xe, cắm trại.
## Ăn gì
- Bánh căn, bánh tráng nướng, sữa đậu nành nóng.
- Trà atisô, mứt hồng treo gió.
## Mẹo
Đêm Đà Lạt lạnh 12–15°C; cắm trại cần thảm chống ẩm.`,
 `Da Lat sits at about 1,500 m and is cool all year.
## Where to go
- **Xuân Hương Lake – Da Lat market**: morning strolls and a night market.
- **Cầu Đất tea hills**: about 25 km out, best at sunrise.
- **Valley of Love, Tuyền Lâm Lake**: cycling and camping.
## What to eat
- Bánh căn, grilled rice paper and hot soy milk.
- Artichoke tea and air-dried persimmons.
## Tip
Nights drop to 12–15°C; campers need a moisture-proof mat.`,
 ['24883735706','29156087649','22364785385','27405925147']),
P('dl','2026-11-20','C_dl',['Đắk Lắk: thác Dray Nur, cà phê Robusta và cồng chiêng','Dak Lak: Dray Nur falls, Robusta coffee and gongs','多乐：德莱努瀑布、罗布斯塔咖啡与锣钲','닥락: 드레이누르 폭포, 로부스타, 징','Даклак: водопад, робуста и гонги'],
 ['Thủ phủ cà phê, buôn làng Ê Đê và thác nước mùa mưa.','Coffee capital, Ê Đê villages and rainy-season falls.','咖啡之都、埃地族村落与雨季瀑布。','커피의 수도, 에데 마을, 우기 폭포.','Кофейная столица, деревни эде и водопады.'],
 `Buôn Ma Thuột là thủ phủ cà phê Robusta của Việt Nam.
## Nên đi
- **Thác Dray Nur – Dray Sáp**: hùng vĩ nhất mùa mưa (tháng 6–10).
- **Buôn Đôn – hồ Lắk**: nhà dài Ê Đê, đi thuyền độc mộc.
- **Bảo tàng Thế giới Cà phê**: lịch sử và văn hoá cà phê.
## Ăn gì
- Cà phê phin Robusta đậm; bún đỏ; gà nướng cơm lam.
## Mẹo
Đường đến thác trơn trượt, mang giày bám tốt và còi khẩn cấp khi đi rừng.`,
 `Buôn Ma Thuột is Vietnam's Robusta coffee capital.
## Where to go
- **Dray Nur – Dray Sáp falls**: most powerful in the rainy season (Jun–Oct).
- **Buôn Đôn – Lắk Lake**: Ê Đê longhouses and dugout canoes.
- **World Coffee Museum**: coffee history and culture.
## What to eat
- Strong Robusta phin coffee, red noodle soup, grilled chicken with bamboo rice.
## Tip
Trails to the falls are slippery — wear grippy shoes and carry an emergency whistle.`,
 ['27405925147','22364785385','26405631303']),
P('hcm','2026-11-22','C_hcm',['TP. Hồ Chí Minh: chợ Bến Thành, gốm Lái Thiêu và muối Cần Giờ','Ho Chi Minh City: Bến Thành, Lái Thiêu ceramics and Cần Giờ salt','胡志明市：滨城市场、赖绍陶瓷与芹苴盐','호찌민: 벤탄 시장, 라이티에우 도자기, 껀저 소금','Хошимин: рынок Бентхань, керамика и соль Канзё'],
 ['Một ngày nội đô, một ngày Cần Giờ và Bình Dương với gốm, sơn mài.','One day downtown, one day in Cần Giờ and Bình Dương.','市区一日，芹苴与平阳陶瓷漆器一日。','시내 하루, 껀저·빈즈엉 하루.','День в центре, день в Канзё и Биньзыонге.'],
 `Sài Gòn sôi động 24 giờ, nhưng chỉ cách hơn 1 giờ đã có rừng ngập mặn và làng nghề.
## Nên đi
- **Chợ Bến Thành – phố đi bộ Nguyễn Huệ**: buổi tối mát và đông vui.
- **Cần Giờ**: rừng ngập mặn, ruộng muối, đảo khỉ.
- **Lái Thiêu (Bình Dương)**: lò gốm men xanh trổ và làng sơn mài Tương Bình Hiệp.
## Ăn gì
- Cơm tấm, hủ tiếu, ốc ở quận 4.
- Muối ớt Cần Giờ – quà nhỏ gọn.
## Mẹo
Mưa chiều tháng 5–11: mang ô gọn, bọc chống nước cho vali khi di chuyển.`,
 `Saigon runs 24/7, yet mangroves and craft villages are only an hour away.
## Where to go
- **Bến Thành Market – Nguyễn Huệ walking street**: cool, lively evenings.
- **Cần Giờ**: mangrove forest, salt fields, monkey island.
- **Lái Thiêu (Bình Dương)**: green-glaze kilns and Tương Bình Hiệp lacquer village.
## What to eat
- Broken rice, hủ tiếu, snails in District 4.
- Cần Giờ chilli salt — a compact gift.
## Tip
Afternoon rain May–Nov: carry a compact umbrella and a waterproof suitcase cover.`,
 ['26305803393','27855484934','26655422024','27955733467']),
P('ct','2026-11-24','B_ct',['Cần Thơ: chợ nổi Cái Răng, bánh pía và khô cá tra','Can Tho: Cái Răng floating market, bánh pía and dried catfish','芹苴：丐冷水上市场、饼皮与干鱼','껀터: 까이랑 수상시장, 반삐아, 말린 메기','Кантхо: плавучий рынок, бань пиа и сушёная рыба'],
 ['Dậy 5 giờ sáng ra chợ nổi, rồi về miệt vườn ăn trái cây.','Wake at 5 am for the floating market, then fruit orchards.','清晨5点去水上市场，再去果园。','새벽 5시 수상시장, 그리고 과수원.','Подъём в 5 утра на плавучий рынок, затем сады.'],
 `Cần Thơ là trung tâm miền Tây, sống cùng sông nước.
## Nên đi
- **Chợ nổi Cái Răng**: họp từ 5–8 giờ sáng, nhìn “cây bẹo” để biết ghe bán gì.
- **Vườn trái cây Phong Điền**: mùa chôm chôm, sầu riêng tháng 5–7.
- **Thiền viện Trúc Lâm Phương Nam**.
## Ăn gì
- Hủ tiếu, bánh xèo, lẩu mắm.
- Bánh pía Sóc Trăng, khô cá tra – quà để được lâu.
## Mẹo
Đi ghe sáng sớm nên mang túi chống nước và áo khoác mỏng.`,
 `Can Tho is the heart of the Mekong Delta, living with the river.
## Where to go
- **Cái Răng floating market**: 5–8 am; the hanging poles show what each boat sells.
- **Phong Điền orchards**: rambutan and durian in May–July.
- **Trúc Lâm Phương Nam Zen monastery**.
## What to eat
- Hủ tiếu, bánh xèo, fermented fish hotpot.
- Sóc Trăng bánh pía and dried catfish — gifts that keep.
## Tip
For early boat trips, bring a waterproof bag and a light jacket.`,
 ['28755719505','26405631303','29905484448']),
P('ag','2026-11-26','C_ag',['An Giang – Phú Quốc: nước mắm, thốt nốt và biển đảo','An Giang – Phu Quoc: fish sauce, palm sugar and islands','安江—富国：鱼露、糖棕与海岛','안장-푸꾸옥: 느억맘, 팜슈거, 섬','Анзянг – Фукуок: рыбный соус, пальмовый сахар, острова'],
 ['Rừng tràm Trà Sư, bò cạp thốt nốt và nhà thùng nước mắm.','Trà Sư forest, palm sugar trees and fish-sauce barrel houses.','茶师红树林、糖棕与鱼露桶屋。','짜쓰 숲, 팜나무, 느억맘 통 창고.','Лес Чашы, сахарные пальмы, бочки рыбного соуса.'],
 `Sau sáp nhập, An Giang gồm cả vùng Bảy Núi và đảo Phú Quốc.
## Nên đi
- **Rừng tràm Trà Sư**: mùa nước nổi tháng 9–11, đi xuồng giữa bèo xanh.
- **Núi Sam – miếu Bà Chúa Xứ**.
- **Phú Quốc**: Bãi Sao, nhà thùng nước mắm, làng chài Hàm Ninh.
## Ăn gì
- Bún cá Châu Đốc, bánh bò thốt nốt.
- Nước mắm Phú Quốc: chọn chai có chỉ dẫn địa lý; hàng lỏng gửi ký gửi theo quy định hàng không.
## Mẹo
Nước mắm là chất lỏng có mùi: bọc kín, chống rò trước khi đóng vali.`,
 `Since the merger, An Giang includes the Seven Mountains and Phú Quốc island.
## Where to go
- **Trà Sư cajuput forest**: flood season Sep–Nov, row through green duckweed.
- **Sam Mountain – Bà Chúa Xứ temple**.
- **Phú Quốc**: Sao Beach, fish-sauce barrel houses, Hàm Ninh fishing village.
## What to eat
- Châu Đốc fish noodle soup, palm-sugar sponge cake.
- Phú Quốc fish sauce: pick bottles with geographical indication; check airline rules for liquids.
## Tip
Fish sauce is a liquid with a strong smell — seal it leak-proof before packing.`,
 ['26305803393','27455631291','27855484934','28755719505'])
];
module.exports = {aff:AFF, shop:{name:'Phukiendulich.vn', id:'1308891043', url:'https://shopee.vn/phukiendulich.vnn'}, posts};
