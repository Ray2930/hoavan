// Nội dung blog có ảnh theo từng mục: go = nên đi, eat = ăn gì, stay = ở đâu, cafe = cà phê & check-in, tip = mẹo.
// Mỗi mục: k = tên file ảnh (img/blog/k.jpg), q = từ khoá tìm ảnh Wikimedia Commons, n/d = [vi, en].
const I = (k, q, nvi, nen, dvi, den) => ({k, q, n:[nvi, nen], d:[dvi, den]});
module.exports = {
hn: {
 go: [I('hn_go1','Hoan Kiem Lake Ngoc Son Temple','Hồ Hoàn Kiếm – đền Ngọc Sơn','Hoàn Kiếm Lake & Ngọc Sơn Temple','Đi bộ một vòng hồ khoảng 30 phút; phố đi bộ mở từ tối thứ Sáu đến hết Chủ nhật.','A loop takes about 30 minutes; the walking street opens Friday evening to Sunday.'),
      I('hn_go2','Temple of Literature Hanoi','Văn Miếu – Quốc Tử Giám','Temple of Literature','Trường đại học đầu tiên của Việt Nam. Đến trước 9 giờ để tránh đông.','Vietnam\'s first university. Arrive before 9 am to beat the crowds.'),
      I('hn_go3','Bat Trang pottery village','Làng gốm Bát Tràng','Bát Tràng pottery village','Cách trung tâm khoảng 15 km, có lớp tự nặn gốm 1–2 giờ.','About 15 km out; join a 1–2 hour pottery class.')],
 eat: [I('hn_eat1','Pho bo Hanoi bowl','Phở bò','Beef phở','Ăn sáng ở các quán lâu năm phố Bát Đàn, Lý Quốc Sư.','Breakfast at long-running shops on Bát Đàn and Lý Quốc Sư.'),
       I('hn_eat2','Bun cha Hanoi','Bún chả','Bún chả','Món trưa của người Hà Nội, thịt nướng than hoa ăn với bún và nước chấm.','Hanoi\'s lunch: charcoal-grilled pork with noodles and dipping sauce.')],
 stay: [I('hn_stay1','Hanoi Old Quarter street','Khu phố cổ Hoàn Kiếm','Old Quarter, Hoàn Kiếm','Nhiều homestay và khách sạn nhỏ, đi bộ tới hồ và chợ Đồng Xuân.','Plenty of homestays and small hotels, walking distance to the lake and Đồng Xuân market.'),
        I('hn_stay2','Sofitel Legend Metropole Hanoi','Sofitel Legend Metropole','Sofitel Legend Metropole','Khách sạn cổ mở từ năm 1901, hợp kỳ nghỉ sang trọng.','Historic hotel opened in 1901, for a luxury stay.')],
 cafe: [I('hn_cafe1','Hanoi train street','Phố đường tàu','Train Street','Ngắm từ xa và làm theo hướng dẫn của chính quyền, không đứng trên đường ray.','Watch from a distance and follow local rules — never stand on the tracks.'),
        I('hn_cafe2','Egg coffee Hanoi','Cà phê trứng','Egg coffee','Món cà phê đặc trưng Hà Nội, béo và thơm như kem trứng.','Hanoi\'s signature coffee topped with whipped egg cream.')],
 tip: [I('hn_tip','Hanoi winter street','Mùa đông lạnh 10–12°C','Winters drop to 10–12°C','Mang áo khoác mỏng và giày đi bộ êm.','Bring a light jacket and comfortable walking shoes.')]
},
hp: {
 go: [I('hp_go1','Hai Phong Opera House','Nhà hát Lớn Hải Phòng','Hai Phong Opera House','Kiến trúc Pháp đầu thế kỷ 20 ngay trung tâm.','Early-20th-century French building in the centre.'),
      I('hp_go2','Do Son beach Hai Phong','Biển Đồ Sơn','Đồ Sơn beach','Bãi biển và đồi thông cách trung tâm khoảng 20 km.','Beaches and pine hills about 20 km from town.'),
      I('hp_go3','Lan Ha Bay Cat Ba','Cát Bà – vịnh Lan Hạ','Cát Bà – Lan Hạ Bay','Đi tàu cao tốc, nên ở 2 ngày 1 đêm để chèo kayak.','Take the speedboat and stay a night to kayak.')],
 eat: [I('hp_eat1','Banh da cua Hai Phong','Bánh đa cua','Crab noodle soup','Nước riêu cua với bánh đa đỏ, món sáng quen thuộc.','Crab broth with red rice noodles, a breakfast staple.'),
       I('hp_eat2','Banh mi que Hai Phong','Bánh mì que','Stick bread','Bánh mì nhỏ nhân pa tê cay, dễ mang theo.','Thin baguette with spicy pâté, easy to take away.')],
 stay: [I('hp_stay1','Hai Phong city centre','Trung tâm quận Hồng Bàng','Hồng Bàng centre','Gần Nhà hát Lớn, phố ăn uống và ga tàu.','Near the Opera House, food streets and the station.'),
        I('hp_stay2','Cat Ba town','Thị trấn Cát Bà','Cát Bà town','Nhiều khách sạn hướng biển, tiện đi tàu ra vịnh.','Sea-view hotels and easy boat trips to the bay.')],
 cafe: [I('hp_cafe1','Tam Bac flower market Hai Phong','Chợ hoa Tam Bạc','Tam Bạc flower street','Phố hoa ven sông, đẹp nhất dịp cận Tết.','Riverside flower street, best before Tết.'),
        I('hp_cafe2','Hai Phong flamboyant tree red','Mùa hoa phượng','Flame tree season','Tháng 5–6 phượng đỏ rực khắp "thành phố hoa phượng đỏ".','In May–June the "city of red flame trees" blooms.')],
 tip: [I('hp_tip','Cat Ba speedboat pier','Đặt vé tàu ra Cát Bà sớm','Book Cát Bà boats early','Cuối tuần hè vé tàu cao tốc hết nhanh.','Summer weekend speedboats sell out fast.')]
},
qn: {
 go: [I('qn_go1','Ha Long Bay cruise','Du thuyền vịnh Hạ Long','Hạ Long Bay cruise','Tuyến hang Sửng Sốt – đảo Ti Tốp phổ biến nhất.','The Sửng Sốt cave – Ti Tốp island route is the classic.'),
      I('qn_go2','Ha Long Bay kayak','Chèo kayak hang Luồn','Kayak at Luồn cave','Nước lặng, hợp người mới chơi.','Calm water, good for beginners.'),
      I('qn_go3','Yen Tu mountain pagoda','Núi Yên Tử','Yên Tử mountain','Núi thiêng của Thiền phái Trúc Lâm, có cáp treo.','Sacred mountain of Trúc Lâm Zen, with a cable car.')],
 eat: [I('qn_eat1','Cha muc Ha Long squid cake','Chả mực giã tay','Hand-pounded squid cake','Miếng chả dai, thơm, ăn với xôi trắng.','Springy and fragrant, eaten with sticky rice.'),
       I('qn_eat2','Ha Long seafood market','Hải sản chợ Hạ Long','Hạ Long seafood','Chọn tại chợ rồi nhờ quán chế biến.','Pick at the market, have a restaurant cook it.')],
 stay: [I('qn_stay1','Bai Chay Ha Long','Khu Bãi Cháy','Bãi Cháy','Khách sạn nhìn ra vịnh, gần bến tàu du lịch.','Bay-view hotels near the cruise port.'),
        I('qn_stay2','Ha Long Bay overnight cruise ship','Ngủ đêm trên du thuyền','Overnight on a cruise','Trải nghiệm bình minh giữa vịnh.','Wake up to sunrise in the middle of the bay.')],
 cafe: [I('qn_cafe1','Queen cable car Ha Long','Cáp treo Nữ Hoàng','Queen Cable Car','Ngắm toàn cảnh vịnh và thành phố từ trên cao.','See the bay and city from above.'),
        I('qn_cafe2','Ha Long night market','Chợ đêm Hạ Long','Hạ Long night market','Đi dạo, ăn vặt và mua quà buổi tối.','Evening strolls, snacks and souvenirs.')],
 tip: [I('qn_tip','Ha Long Bay boat kayak waterproof','Mang túi chống nước','Bring a dry bag','Giữ điện thoại khô khi chèo kayak.','Keep your phone dry while kayaking.')]
},
nb: {
 go: [I('nb_go1','Trang An boat','Tràng An','Tràng An','Đi đò qua các hang đá vôi, khoảng 2–3 giờ.','Row through limestone caves, 2–3 hours.'),
      I('nb_go2','Hang Mua viewpoint','Hang Múa','Hang Múa','Leo khoảng 500 bậc để ngắm cánh đồng Tam Cốc.','Climb about 500 steps for views over Tam Cốc.'),
      I('nb_go3','Bai Dinh pagoda','Chùa Bái Đính','Bái Đính pagoda','Quần thể chùa lớn, nên đi xe điện bên trong.','A vast temple complex — use the electric carts.')],
 eat: [I('nb_eat1','Ninh Binh goat meat','Dê núi','Mountain goat','Dê tái chanh ăn với lá sung, đặc sản vùng núi đá.','Lime-cured goat with fig leaves, the local speciality.'),
       I('nb_eat2','Com chay Ninh Binh','Cơm cháy','Crispy rice','Cơm cháy giòn rưới nước sốt, mua gói làm quà.','Crispy rice with sauce; buy packs as gifts.')],
 stay: [I('nb_stay1','Tam Coc homestay rice field','Homestay Tam Cốc','Tam Cốc homestays','Ở giữa ruộng lúa và núi đá, có xe đạp miễn phí.','Among rice fields and karsts, often with free bikes.'),
        I('nb_stay2','Ninh Binh city','Trung tâm Ninh Bình','Ninh Bình centre','Tiện bắt xe, gần ga tàu.','Handy for buses and the train station.')],
 cafe: [I('nb_cafe1','Tam Coc rice field golden','Mùa lúa chín Tam Cốc','Golden rice in Tam Cốc','Cuối tháng 5 – đầu tháng 6 lúa vàng, đẹp nhất để chụp ảnh.','Late May–early June the fields turn gold.'),
        I('nb_cafe2','Thung Nham bird park','Vườn chim Thung Nham','Thung Nham bird park','Ngắm đàn cò về tổ lúc chiều tối.','Watch egrets return at dusk.')],
 tip: [I('nb_tip','Ninh Binh bicycle karst','Thuê xe đạp','Rent a bicycle','Đường quanh Tam Cốc bằng phẳng, đạp xe rất dễ.','Flat roads around Tam Cốc make cycling easy.')]
},
lc: {
 go: [I('lc_go1','Fansipan summit','Đỉnh Fansipan','Fansipan peak','"Nóc nhà Đông Dương", đi cáp treo từ Sa Pa.','The "Roof of Indochina", by cable car from Sa Pa.'),
      I('lc_go2','Cat Cat village Sapa','Bản Cát Cát','Cát Cát village','Bản người H\'Mông, có thác và nghề dệt chàm.','A Hmong village with a waterfall and indigo weaving.'),
      I('lc_go3','Muong Hoa valley terraces','Thung lũng Mường Hoa','Mường Hoa valley','Ruộng bậc thang đẹp nhất tháng 9.','Rice terraces at their best in September.')],
 eat: [I('lc_eat1','Thang co','Thắng cố','Thắng cố stew','Món hầm truyền thống ở chợ phiên vùng cao.','A traditional stew of highland markets.'),
       I('lc_eat2','Sapa grilled food street','Đồ nướng Sa Pa','Sa Pa barbecue','Xiên nướng, trứng nướng bên bếp than buổi tối.','Grilled skewers and eggs over charcoal at night.')],
 stay: [I('lc_stay1','Sapa town lake','Thị trấn Sa Pa','Sa Pa town','Gần hồ, nhà thờ đá và chợ đêm.','Near the lake, stone church and night market.'),
        I('lc_stay2','Ta Van homestay Sapa','Homestay Tả Van','Tả Van homestays','Ở nhà người Giáy, ngắm ruộng bậc thang.','Stay with a Giáy family above the terraces.')],
 cafe: [I('lc_cafe1','Sapa stone church','Nhà thờ đá Sa Pa','Sa Pa Stone Church','Điểm hẹn buổi tối, có chợ tình cuối tuần.','Evening meeting point with weekend festivities.'),
        I('lc_cafe2','Sapa cloud hunting','Săn mây Sa Pa','Cloud hunting','Sáng sớm từ tháng 10 đến tháng 3 dễ gặp biển mây.','Sea of clouds on early mornings from October to March.')],
 tip: [I('lc_tip','Sapa trekking','Mang giày leo núi','Wear trekking shoes','Đường đất trơn sau mưa, nên đi cùng người bản địa.','Trails are slippery after rain — go with a local guide.')]
},
hue: {
 go: [I('hue_go1','Imperial City Hue','Đại Nội Huế','Huế Imperial City','Kinh thành triều Nguyễn, nên đi buổi sáng hoặc tối.','The Nguyễn dynasty citadel — visit morning or evening.'),
      I('hue_go2','Thien Mu Pagoda','Chùa Thiên Mụ','Thiên Mụ Pagoda','Tháp Phước Duyên bên sông Hương.','The Phước Duyên tower above the Perfume River.'),
      I('hue_go3','Khai Dinh tomb','Lăng Khải Định','Khải Định tomb','Lăng khảm sành sứ cầu kỳ nhất.','The most ornate mosaic tomb.')],
 eat: [I('hue_eat1','Bun bo Hue','Bún bò Huế','Bún bò Huế','Nước dùng sả, mắm ruốc, cay nhẹ.','Lemongrass broth with shrimp paste and chilli.'),
       I('hue_eat2','Banh beo Hue','Bánh bèo, bánh nậm','Bánh bèo & bánh nậm','Bánh nhỏ của ẩm thực cung đình, ăn chiều.','Small royal-style rice cakes for an afternoon snack.')],
 stay: [I('hue_stay1','Perfume River Hue','Bờ nam sông Hương','South bank of the Perfume River','Khu khách sạn, phố đi bộ và quán ăn.','Hotels, walking street and restaurants.'),
        I('hue_stay2','Hue garden house','Nhà vườn Huế','Huế garden houses','Nhà rường trong vườn, yên tĩnh.','Wooden houses in quiet gardens.')],
 cafe: [I('hue_cafe1','Salt coffee Hue','Cà phê muối','Salt coffee','Món cà phê nổi tiếng Huế, vị mặn béo lạ miệng.','Huế\'s famous coffee with a salty cream top.'),
        I('hue_cafe2','Truong Tien Bridge night','Cầu Trường Tiền về đêm','Trường Tiền Bridge at night','Đèn đổi màu, chụp ảnh từ bờ sông.','Colour-changing lights, best shot from the bank.')],
 tip: [I('hue_tip','Hue rain','Huế hay mưa','Huế rains a lot','Mùa mưa từ tháng 9 đến tháng 12, mang áo mưa.','Rainy season runs September–December; bring a raincoat.')]
},
dn: {
 go: [I('dn_go1','Golden Bridge Ba Na Hills','Cầu Vàng – Bà Nà','Golden Bridge, Bà Nà','Cây cầu "bàn tay" nổi tiếng trên núi Bà Nà.','The famous "hands" bridge on Bà Nà mountain.'),
      I('dn_go2','Hoi An ancient town lanterns','Phố cổ Hội An','Hội An Ancient Town','Đêm rằm thả đèn hoa đăng trên sông Hoài.','Release lanterns on the Hoài River at full moon.'),
      I('dn_go3','Marble Mountains Da Nang','Ngũ Hành Sơn','Marble Mountains','Hang động và làng đá Non Nước dưới chân núi.','Caves, with Non Nước stone village below.')],
 eat: [I('dn_eat1','Mi Quang','Mì Quảng','Mì Quảng','Sợi mì vàng, ít nước, rắc bánh tráng nướng.','Yellow noodles, little broth, crushed rice crackers.'),
       I('dn_eat2','Cao lau Hoi An','Cao lầu Hội An','Hội An cao lầu','Sợi dai đặc trưng chỉ có ở Hội An.','Chewy noodles found only in Hội An.')],
 stay: [I('dn_stay1','My Khe beach Da Nang','Ven biển Mỹ Khê','Mỹ Khê beachfront','Khách sạn sát biển, tắm sáng sớm.','Beachfront hotels for early swims.'),
        I('dn_stay2','Hoi An homestay','Homestay Hội An','Hội An homestays','Ở gần phố cổ, thuê xe đạp đi An Bàng.','Near the old town; cycle to An Bàng beach.')],
 cafe: [I('dn_cafe1','Dragon Bridge Da Nang fire','Cầu Rồng phun lửa','Dragon Bridge show','Phun lửa, phun nước 21 giờ tối thứ Bảy, Chủ nhật.','Fire and water show at 9 pm on weekends.'),
        I('dn_cafe2','Son Tra peninsula','Bán đảo Sơn Trà','Sơn Trà peninsula','Chùa Linh Ứng và điểm ngắm toàn thành phố.','Linh Ứng pagoda and city views.')],
 tip: [I('dn_tip','Da Nang beach sunrise','Tắm biển trước 9 giờ','Swim before 9 am','Nắng miền Trung gắt, mang kem chống nắng.','Central sun is strong — bring sunscreen.')]
},
kh: {
 go: [I('kh_go1','Po Nagar Cham towers Nha Trang','Tháp Bà Ponagar','Po Nagar Cham Towers','Tháp Chăm cổ bên sông Cái.','Ancient Cham towers by the Cái River.'),
      I('kh_go2','Nha Trang islands boat','Tour 4 đảo Nha Trang','Nha Trang island hopping','Lặn ngắm san hô ở Hòn Mun.','Snorkel the coral at Hòn Mun.'),
      I('kh_go3','Vinh Hy bay Ninh Thuan','Vịnh Vĩnh Hy','Vĩnh Hy Bay','Vịnh đẹp ở Ninh Thuận, đi tàu đáy kính.','A beautiful Ninh Thuận bay with glass-bottom boats.')],
 eat: [I('kh_eat1','Bun cha ca Nha Trang','Chả cá biển','Sea-fish cakes','Chả cá chiên vàng, ăn với bún hoặc nấu bún chả cá nước trong.','Golden fried fish cake, eaten with noodles or in a clear fish-cake soup.'),
       I('kh_eat2','Nem nuong Ninh Hoa','Nem nướng Ninh Hòa','Ninh Hòa grilled pork rolls','Cuốn bánh tráng với rau và nước chấm sệt.','Rolled in rice paper with herbs and thick sauce.')],
 stay: [I('kh_stay1','Tran Phu beach Nha Trang','Đường Trần Phú','Trần Phú beachfront','Dải khách sạn ven biển trung tâm.','The central beachfront hotel strip.'),
        I('kh_stay2','Cam Ranh beach resort','Bãi Dài Cam Ranh','Bãi Dài, Cam Ranh','Resort yên tĩnh gần sân bay.','Quiet resorts near the airport.')],
 cafe: [I('kh_cafe1','Hon Chong Nha Trang','Hòn Chồng','Hòn Chồng rocks','Bãi đá ngắm bình minh, có quán cà phê view biển.','Sunrise rocks with sea-view cafés.'),
        I('kh_cafe2','Nam Cuong sand dunes Ninh Thuan','Đồi cát ven biển','Coastal sand dunes','Đồi cát Nam Cương (Ninh Thuận cũ) đẹp nhất lúc hoàng hôn, nên đi xe jeep hoặc trượt cát.','The Nam Cương dunes (former Ninh Thuận) glow at sunset; try a jeep ride or sand sliding.')],
 tip: [I('kh_tip','Nha Trang beach umbrella','Đi biển tháng 2–8','Beach season Feb–Aug','Tháng 10–12 hay mưa và biển động.','October–December brings rain and rough seas.')]
},
ld: {
 go: [I('ld_go1','Xuan Huong Lake Da Lat','Hồ Xuân Hương','Xuân Hương Lake','Đi bộ quanh hồ, đạp vịt buổi chiều.','Lakeside walks and pedal boats.'),
      I('ld_go2','Cau Dat tea hills','Đồi chè Cầu Đất','Cầu Đất tea hills','Đồi chè và nhà máy chè cổ, săn mây sáng sớm.','Tea hills and a historic tea factory; clouds at dawn.'),
      I('ld_go3','Langbiang mountain','Núi Langbiang','Langbiang mountain','Đi xe jeep lên đỉnh Radar ngắm thành phố.','Jeep up to Radar peak for city views.')],
 eat: [I('ld_eat1','Banh can Da Lat','Bánh căn','Bánh căn','Bánh nướng khuôn đất, chấm nước xíu mại.','Clay-mould pancakes dipped in meatball sauce.'),
       I('ld_eat2','Da Lat night market food','Ăn vặt chợ đêm','Night market snacks','Bánh tráng nướng, sữa đậu nành nóng.','Grilled rice paper and hot soy milk.')],
 stay: [I('ld_stay1','Dalat Palace hotel','Khách sạn Dalat Palace','Dalat Palace hotel','Khách sạn cổ thời Pháp nhìn ra hồ.','French-era hotel overlooking the lake.'),
        I('ld_stay2','Da Lat pine forest villa','Villa trong rừng thông','Villas in the pines','Nhà gỗ, có lò sưởi, hợp đi nhóm.','Wooden houses with fireplaces, good for groups.')],
 cafe: [I('ld_cafe1','Da Lat market night','Chợ đêm Đà Lạt','Đà Lạt night market','Khu trung tâm đông vui nhất buổi tối.','The liveliest spot in town after dark.'),
        I('ld_cafe2','Da Lat railway station','Ga Đà Lạt','Đà Lạt railway station','Nhà ga kiến trúc Art Deco, chụp ảnh rất đẹp.','Art Deco station, great for photos.')],
 tip: [I('ld_tip','Da Lat foggy morning','Đêm lạnh 12–15°C','Nights at 12–15°C','Mang áo ấm dù đi vào mùa hè.','Bring warm clothes even in summer.')]
},
dl: {
 go: [I('dl_go1','Dray Nur waterfall','Thác Dray Nur','Dray Nur waterfall','Thác hùng vĩ nhất mùa mưa (tháng 6–10).','Most powerful in the rainy season (June–October).'),
      I('dl_go2','Lak lake','Hồ Lắk','Lắk Lake','Đi thuyền độc mộc, thăm buôn Jun.','Dugout canoes and Jun village.'),
      I('dl_go3','Ganh Da Dia Phu Yen','Gành Đá Đĩa','Gành Đá Đĩa','Bãi đá cột bazan ở Phú Yên (nay thuộc Đắk Lắk).','Basalt columns in former Phú Yên.')],
 eat: [I('dl_eat1','Vietnamese coffee phin','Cà phê phin Buôn Ma Thuột','Buôn Ma Thuột phin coffee','Robusta đậm, uống đen đá hoặc sữa đá.','Strong robusta, black or with condensed milk.'),
       I('dl_eat2','Bun do Dak Lak','Bún đỏ','Bún đỏ noodles','Sợi bún đỏ với chả, trứng cút, món sáng Buôn Ma Thuột.','Red noodles with fish cake and quail eggs.')],
 stay: [I('dl_stay1','Buon Ma Thuot city','Trung tâm Buôn Ma Thuột','Buôn Ma Thuột centre','Gần bảo tàng, quán cà phê và bến xe.','Near the museums, cafés and bus station.'),
        I('dl_stay2','Ede long house','Nhà dài Ê Đê','Ê Đê long house','Ngủ nhà sàn ở buôn Akô Dhông.','Sleep in a long house at Akô Dhông village.')],
 cafe: [I('dl_cafe1','World Coffee Museum Buon Ma Thuot','Bảo tàng Thế giới Cà phê','World Coffee Museum','Kiến trúc nhà dài cách điệu, điểm check-in nổi tiếng.','Stylised long-house architecture, a favourite photo spot.'),
        I('dl_cafe2','Coffee plantation Vietnam Central Highlands','Mùa hoa cà phê','Coffee blossom season','Tháng 2–3 hoa cà phê nở trắng, thơm khắp vườn.','In February–March the plantations turn white and fragrant.')],
 tip: [I('dl_tip','Coffee beans roasting','Mua cà phê tại xưởng','Buy at the roastery','Hỏi rõ tỉ lệ robusta/arabica và ngày rang.','Ask the robusta/arabica ratio and roast date.')]
},
hcm: {
 go: [I('hcm_go1','Ben Thanh market','Chợ Bến Thành','Bến Thành Market','Biểu tượng Sài Gòn, ăn uống và mua quà.','Saigon\'s icon for food and gifts.'),
      I('hcm_go2','Can Gio mangrove forest','Rừng ngập mặn Cần Giờ','Cần Giờ mangroves','Khu dự trữ sinh quyển, đảo khỉ, đồng muối Lý Nhơn.','Biosphere reserve, monkey island and Lý Nhơn salt fields.'),
      I('hcm_go3','Saigon Notre Dame Cathedral','Nhà thờ Đức Bà – Bưu điện','Notre-Dame & Post Office','Hai công trình Pháp cạnh nhau ở quận 1.','Two French landmarks side by side in District 1.')],
 eat: [I('hcm_eat1','Com tam Saigon','Cơm tấm','Broken rice','Sườn nướng, bì, chả trứng – món sáng của người Sài Gòn.','Grilled pork chop, shredded skin and egg meatloaf.'),
       I('hcm_eat2','Banh mi Saigon','Bánh mì Sài Gòn','Saigon bánh mì','Bánh mì giòn, nhân pa tê và thịt nguội.','Crisp baguette with pâté and cold cuts.')],
 stay: [I('hcm_stay1','Hotel Majestic Saigon','Khách sạn Majestic','Hotel Majestic','Khách sạn cổ bên sông Sài Gòn, mở năm 1925.','Riverside heritage hotel opened in 1925.'),
        I('hcm_stay2','Bui Vien walking street','Khu Phạm Ngũ Lão','Phạm Ngũ Lão area','Nhiều khách sạn bình dân, phố Tây Bùi Viện.','Budget hotels around Bùi Viện street.')],
 cafe: [I('hcm_cafe1','42 Nguyen Hue apartment','Chung cư cà phê 42 Nguyễn Huệ','The café apartments, 42 Nguyễn Huệ','Toà chung cư cũ toàn quán cà phê nhìn ra phố đi bộ.','An old block full of cafés over the walking street.'),
        I('hcm_cafe2','Landmark 81','Landmark 81 SkyView','Landmark 81 SkyView','Đài quan sát cao nhất Việt Nam.','Vietnam\'s highest observation deck.')],
 tip: [I('hcm_tip','Saigon motorbike traffic','Đặt xe công nghệ','Use ride-hailing apps','Biết trước giá, tránh giờ cao điểm 17–19 giờ.','Fixed prices; avoid the 5–7 pm rush.')]
},
ct: {
 go: [I('ct_go1','Cai Rang floating market','Chợ nổi Cái Răng','Cái Răng floating market','Đi lúc 5–6 giờ sáng, ăn hủ tiếu trên ghe.','Go at 5–6 am and eat noodles on a boat.'),
      I('ct_go2','Ninh Kieu wharf','Bến Ninh Kiều','Ninh Kiều wharf','Đi dạo ven sông Hậu buổi tối.','Evening stroll on the Hậu River.'),
      I('ct_go3','Binh Thuy ancient house','Nhà cổ Bình Thủy','Bình Thủy ancient house','Nhà cổ Pháp – Hoa hơn 150 năm.','A 150-year-old French–Chinese villa.')],
 eat: [I('ct_eat1','Hu tieu Nam Vang','Hủ tiếu Cái Răng','Cái Răng noodles','Sợi hủ tiếu dai làm từ gạo miền Tây.','Chewy noodles made from Mekong rice.'),
       I('ct_eat2','Banh pia Soc Trang','Bánh pía Sóc Trăng','Sóc Trăng bánh pía','Bánh nhiều lớp nhân sầu riêng, đậu xanh.','Flaky cakes filled with durian and mung bean.')],
 stay: [I('ct_stay1','Can Tho city riverside','Trung tâm Ninh Kiều','Ninh Kiều centre','Gần bến, chợ đêm và cầu đi bộ.','Near the wharf, night market and footbridge.'),
        I('ct_stay2','Mekong delta homestay garden','Homestay miệt vườn Phong Điền','Phong Điền garden homestays','Ngủ giữa vườn cây trái, gần chợ nổi.','Sleep among fruit orchards near the floating market.')],
 cafe: [I('ct_cafe1','Can Tho pedestrian bridge','Cầu đi bộ Ninh Kiều','Ninh Kiều footbridge','Cầu "nụ sen" lên đèn buổi tối.','The lotus-bud bridge lights up at night.'),
        I('ct_cafe2','Mekong fruit orchard','Vườn trái cây miệt vườn','Fruit orchards','Hái chôm chôm, sầu riêng theo mùa (tháng 5–8).','Pick rambutan and durian in season (May–August).')],
 tip: [I('ct_tip','Mekong boat sunrise','Thuê ghe từ tối hôm trước','Book a boat the night before','Ra chợ nổi trước 6 giờ mới thấy cảnh tấp nập.','Reach the market before 6 am to see it busy.')]
},
ag: {
 go: [I('ag_go1','Tra Su cajuput forest','Rừng tràm Trà Sư','Trà Sư cajuput forest','Mùa nước nổi tháng 9–11, đi xuồng giữa bèo xanh.','Flood season Sept–Nov, row through green duckweed.'),
      I('ag_go2','Sam mountain Chau Doc','Núi Sam – miếu Bà Chúa Xứ','Sam Mountain','Điểm hành hương lớn nhất miền Tây.','The Mekong\'s biggest pilgrimage site.'),
      I('ag_go3','Phu Quoc Sao beach','Bãi Sao Phú Quốc','Sao Beach, Phú Quốc','Bãi cát trắng, nước trong ở phía nam đảo.','White sand and clear water in the south of the island.')],
 eat: [I('ag_eat1','Mam Chau Doc market','Chợ mắm Châu Đốc','Châu Đốc fermented-fish market','Hàng chục loại mắm: mắm thái, mắm lóc, mắm sặc; nên ăn thử bún cá, lẩu mắm gần chợ.','Dozens of fermented fish: mắm thái, snakehead, gourami; try fish noodles or mắm hotpot nearby.'),
       I('ag_eat2','Phu Quoc fish sauce barrels','Nhà thùng nước mắm Phú Quốc','Phú Quốc fish-sauce barrels','Xem cá cơm ủ trong thùng gỗ lớn.','See anchovies aging in great wooden vats.')],
 stay: [I('ag_stay1','Chau Doc town','Thành phố Châu Đốc','Châu Đốc town','Gần núi Sam, chợ và làng Chăm.','Near Sam Mountain, the market and Cham villages.'),
        I('ag_stay2','Phu Quoc Duong Dong','Dương Đông – Phú Quốc','Dương Đông, Phú Quốc','Gần chợ đêm và bãi Trường.','Near the night market and Long Beach.')],
 cafe: [I('ag_cafe1','Phu Quoc sunset','Hoàng hôn Phú Quốc','Phú Quốc sunset','Bờ tây đảo ngắm mặt trời lặn xuống biển.','The west coast sees the sun set into the sea.'),
        I('ag_cafe2','Phu Quoc night market','Chợ đêm Phú Quốc','Phú Quốc night market','Hải sản nướng và quà đặc sản.','Grilled seafood and local gifts.')],
 tip: [I('ag_tip','Phu Quoc fish sauce bottle','Gửi nước mắm đúng cách','Pack fish sauce properly','Nước mắm là chất lỏng có mùi: bọc kín, gửi hàng ký gửi theo quy định hãng bay.','Seal it tightly and check it in per airline rules.')]
}
};
