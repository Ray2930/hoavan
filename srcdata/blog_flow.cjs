// Khung bài blog kiểu review du lịch (theo flow: mở bài → đến bằng gì → ở đâu → đi lại → ăn gì → cà phê → lịch trình → chi phí & mẹo).
// Giá chỉ để tham khảo, có thể thay đổi theo mùa. Văn bản tự viết, không sao chép nguồn khác.
// move: [tên phương tiện vi, en, chi tiết vi, en, từ khoá Google Maps (nơi xuất phát/đến)]
const M = (nvi, nen, dvi, den, q) => ({n:[nvi, nen], d:[dvi, den], q});
module.exports = {
hn: {
 intro:['Lần nào ra Hà Nội mình cũng để dành một buổi sáng chỉ để đi bộ quanh hồ, ăn bát phở rồi ngồi cà phê nhìn phố. Thành phố này không vội, và đi chậm mới thấy hết cái duyên của nó. Dưới đây là lịch trình 2 ngày 1 đêm mình hay gợi ý cho bạn bè lần đầu ra Thủ đô.','Every trip to Hanoi I save one morning just to walk around the lake, eat a bowl of phở and sit over coffee watching the street. The city rewards a slow pace. Here is the 2-day plan I suggest to friends visiting for the first time.'],
 move:[M('Máy bay','Flight','Từ TP.HCM bay khoảng 2 giờ tới sân bay Nội Bài. Từ sân bay vào phố cổ khoảng 45 phút bằng taxi/Grab hoặc xe buýt sân bay.','About 2 hours from Ho Chi Minh City to Nội Bài airport, then roughly 45 minutes into the Old Quarter by taxi, Grab or the airport bus.','Sân bay Nội Bài'),
       M('Tàu hoả','Train','Tàu Thống Nhất chạy dọc đất nước tới ga Hà Nội (Trần Quý Cáp), hợp với ai thích ngắm cảnh và có nhiều thời gian.','The North–South train ends at Hanoi Station, a good fit if you have time and love the scenery.','Ga Hà Nội')],
 around:['Phố cổ nhỏ nên đi bộ là sướng nhất. Đi xa hơn thì đặt Grab hoặc thử xe điện dạo phố quanh hồ Hoàn Kiếm. Đi Bát Tràng có thể bắt xe buýt hoặc thuê xe máy khoảng 30 phút.','The Old Quarter is small, so walking is best. For longer hops use Grab or the electric buggies around Hoàn Kiếm Lake. Bát Tràng is about 30 minutes by bus or motorbike.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 2–3 triệu đồng (chưa tính vé máy bay), gồm phòng homestay phố cổ, ăn uống và vé tham quan.','About 2–3 million ₫ per person for 2 days 1 night (flights not included): an Old Quarter homestay, food and entry tickets.'],
 tips:[['Mùa thu (tháng 9–11) là lúc Hà Nội dễ chịu nhất.','Autumn (Sep–Nov) is the most pleasant season.'],['Phố đi bộ quanh hồ mở từ tối thứ Sáu đến hết Chủ nhật.','The lakeside walking street runs Friday evening to Sunday.'],['Vào đền, chùa nhớ mặc kín vai và gối.','Cover shoulders and knees at temples.']]
},
hp: {
 intro:['Hải Phòng với mình là thành phố của hoa phượng và những bữa sáng no căng. Cách Hà Nội chưa tới 2 tiếng mà đổi gió hẳn: phố cũ kiểu Pháp, chợ hải sản và một Cát Bà xanh mướt ngay ngoài khơi.','To me Hải Phòng is the city of flame trees and big breakfasts. Under two hours from Hanoi, it feels like a change of air: French-era streets, seafood markets and green Cát Bà just offshore.'],
 move:[M('Xe khách / limousine','Coach / limousine','Từ Hà Nội đi cao tốc Hà Nội – Hải Phòng khoảng 1,5–2 giờ, nhiều chuyến mỗi ngày.','About 1.5–2 hours from Hanoi on the Hanoi–Hải Phòng expressway, many departures daily.','Bến xe Niệm Nghĩa Hải Phòng'),
       M('Tàu hoả','Train','Tàu từ ga Long Biên khoảng 2,5 giờ, chậm hơn nhưng rẻ và ngắm được đồng quê.','Trains from Long Biên take about 2.5 hours: slower, cheaper and scenic.','Ga Hải Phòng'),
       M('Máy bay','Flight','Bay thẳng từ TP.HCM tới sân bay Cát Bi khoảng 2 giờ.','About 2 hours from Ho Chi Minh City to Cát Bi airport.','Sân bay Cát Bi')],
 around:['Trong nội thành đi Grab hoặc thuê xe máy. Ra Cát Bà có thể đi cáp treo vượt biển Phù Long – Cát Hải hoặc phà, rồi đi tiếp xe buýt lên thị trấn.','Use Grab or a rented motorbike in town. For Cát Bà take the sea cable car or the ferry, then a bus to the town.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 1,5–2,5 triệu đồng từ Hà Nội, nếu ra Cát Bà thì cộng thêm tiền phà/cáp treo và phòng.','About 1.5–2.5 million ₫ per person for 2 days 1 night from Hanoi; add the ferry or cable car and a room if you go to Cát Bà.'],
 tips:[['Đi tháng 5–6 để thấy phượng đỏ khắp phố.','Visit in May–June for red flame trees everywhere.'],['Bánh đa cua ngon nhất vào buổi sáng.','Crab noodle soup is best at breakfast.'],['Mua bánh đa đỏ khô về làm quà, nhẹ và để lâu.','Dried red rice noodles make a light, long-lasting gift.']]
},
qn: {
 intro:['Lần đầu thấy vịnh Hạ Long từ boong tàu, mình hiểu vì sao người ta đi rồi vẫn muốn quay lại. Sáng sớm sương còn phủ trên các đảo đá, nước lặng như gương. Bài này dành cho ai muốn đi Hạ Long nhẹ nhàng trong 2 ngày.','The first time I saw Hạ Long Bay from a deck, I understood why people keep coming back. At dawn, mist hangs over the limestone islands and the water is glass-still. This is an easy 2-day plan.'],
 move:[M('Xe limousine / xe khách','Limousine / coach','Từ Hà Nội đi cao tốc khoảng 2–2,5 giờ tới Bãi Cháy, nhiều nhà xe đón tận khách sạn phố cổ.','About 2–2.5 hours from Hanoi to Bãi Cháy on the expressway; many operators pick up in the Old Quarter.','Bãi Cháy Hạ Long'),
       M('Máy bay','Flight','Sân bay Vân Đồn có chuyến từ TP.HCM, từ sân bay về Hạ Long khoảng 1 giờ.','Vân Đồn airport has flights from Ho Chi Minh City; about 1 hour by road to Hạ Long.','Sân bay Vân Đồn')],
 around:['Trong thành phố đi Grab hoặc taxi. Ra vịnh thì chọn tour tàu tại cảng Tuần Châu hoặc cảng quốc tế Hạ Long, có tour nửa ngày hoặc ngủ đêm trên vịnh.','Use Grab or taxis in town. For the bay, book a cruise from Tuần Châu or Hạ Long International Port; half-day and overnight options exist.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 2,5–4 triệu đồng từ Hà Nội, phần lớn là tiền tour tàu.','About 2.5–4 million ₫ per person for 2 days 1 night from Hanoi, mostly the cruise.'],
 tips:[['Chọn tàu có giấy phép và áo phao đầy đủ.','Choose a licensed boat with life jackets.'],['Mùa đông mang áo khoác vì gió trên vịnh lạnh.','Bring a jacket in winter; the bay is windy.'],['Sá sùng khô và trà hoa vàng là quà đặc trưng.','Dried peanut worms and golden camellia tea are local gifts.']]
},
nb: {
 intro:['Ninh Bình là nơi mình hay rủ bạn đi "trốn" cuối tuần: sáng ngồi thuyền giữa núi đá, chiều đạp xe qua ruộng lúa, tối ăn dê núi. Gần Hà Nội mà cảnh như tranh thuỷ mặc.','Ninh Bình is my go-to weekend escape: mornings on a boat between karst peaks, afternoons cycling past rice fields, evenings with mountain goat. Close to Hanoi, yet like an ink painting.'],
 move:[M('Xe khách / limousine','Coach / limousine','Từ Hà Nội khoảng 1,5–2 giờ qua cao tốc Pháp Vân – Cầu Giẽ.','About 1.5–2 hours from Hanoi on the southern expressway.','Bến xe Ninh Bình'),
       M('Tàu hoả','Train','Tàu từ ga Hà Nội tới ga Ninh Bình khoảng 2–2,5 giờ.','About 2–2.5 hours from Hanoi Station to Ninh Bình Station.','Ga Ninh Bình')],
 around:['Thuê xe đạp hoặc xe máy ở Tam Cốc để chạy giữa Tràng An, Hang Múa và Bái Đính. Đi thuyền Tràng An mất khoảng 2–3 giờ, mua vé tại bến.','Rent a bicycle or motorbike in Tam Cốc to ride between Tràng An, Múa Cave and Bái Đính. The Tràng An boat trip takes about 2–3 hours; buy tickets at the pier.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 1,5–2,5 triệu đồng từ Hà Nội, gồm homestay Tam Cốc, vé thuyền và ăn uống.','About 1.5–2.5 million ₫ per person for 2 days 1 night from Hanoi: a Tam Cốc homestay, boat tickets and food.'],
 tips:[['Tháng 5–6 lúa chín vàng ở Tam Cốc.','Rice turns gold in Tam Cốc in May–June.'],['Leo Hang Múa sớm để tránh nắng.','Climb Múa Cave early to beat the heat.'],['Cơm cháy chà bông đóng hộp rất hợp làm quà.','Boxed crispy rice with pork floss makes a handy gift.']]
},
lc: {
 intro:['Sa Pa có những buổi sáng sương dày tới mức chỉ thấy vài mét trước mặt, rồi bất ngờ nắng hé lộ cả thung lũng ruộng bậc thang. Mình thích nhất là được đi bộ xuống bản, mua tấm thổ cẩm từ tay người dệt. Đây là lịch trình nhẹ nhàng cho lần đầu lên Sa Pa.','Sa Pa has mornings so foggy you see only a few metres ahead, until sunlight suddenly reveals a valley of rice terraces. My favourite part is walking down to the villages and buying brocade straight from the weaver. Here is an easy first-timer plan.'],
 move:[M('Xe giường nằm / limousine','Sleeper bus / limousine','Từ Hà Nội đi cao tốc Nội Bài – Lào Cai khoảng 5–6 giờ thẳng lên thị trấn Sa Pa.','About 5–6 hours from Hanoi on the Nội Bài–Lào Cai expressway, straight to Sa Pa town.','Bến xe Sa Pa'),
       M('Tàu đêm','Night train','Tàu từ ga Hà Nội tới ga Lào Cai khoảng 8 giờ, rồi đi xe thêm khoảng 1 giờ lên Sa Pa.','About 8 hours from Hanoi to Lào Cai Station, then roughly 1 hour by road up to Sa Pa.','Ga Lào Cai')],
 around:['Trong thị trấn đi bộ là đủ. Xuống bản Cát Cát, Tả Van nên đi bộ cùng hướng dẫn viên địa phương; nếu thuê xe máy thì chỉ khi đã quen đường đèo dốc.','Walk around town. For Cát Cát or Tả Van, trek with a local guide; rent a motorbike only if you are used to steep mountain roads.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 2,5–4 triệu đồng từ Hà Nội, cộng thêm vé cáp treo Fansipan nếu đi.','About 2.5–4 million ₫ per person for 2 days 1 night from Hanoi, plus the Fansipan cable car if you go.'],
 tips:[['Mang áo ấm cả khi đi mùa hè, tối trên núi rất lạnh.','Pack warm layers even in summer; nights are cold.'],['Đi giày bám tốt, đường xuống bản trơn khi mưa.','Wear grippy shoes; village paths get slippery.'],['Trời sương dày thì để lên Fansipan hôm khác.','Skip Fansipan on very foggy days.']]
},
hue: {
 intro:['Huế làm mình nhớ nhất là tiếng chuông chùa buổi chiều và vị cay của bún bò. Thành phố trầm, cổ, đi đâu cũng gặp lăng tẩm, vườn nhà và những gánh chè nhỏ. Hai ngày ở Huế là vừa đủ để thương.','What stays with me from Huế is the evening temple bell and the heat of bún bò. It is quiet and old: tombs, garden houses and little dessert stalls everywhere. Two days is just enough to fall for it.'],
 move:[M('Máy bay','Flight','Bay tới sân bay Phú Bài (khoảng 15 km từ trung tâm), từ TP.HCM khoảng 1 giờ 20 phút.','Fly into Phú Bài airport, about 15 km from the centre; roughly 1 h 20 min from Ho Chi Minh City.','Sân bay Phú Bài'),
       M('Tàu hoả từ Đà Nẵng','Train from Đà Nẵng','Khoảng 2,5–3 giờ, đoạn qua đèo Hải Vân là một trong những cung tàu đẹp nhất Việt Nam.','About 2.5–3 hours; the Hải Vân Pass stretch is one of Vietnam\'s most beautiful rail rides.','Ga Huế')],
 around:['Thuê xe đạp để dạo quanh Đại Nội, đi Grab hoặc xe máy tới các lăng. Buổi tối có thể đi thuyền trên sông Hương nghe ca Huế.','Rent a bicycle around the Citadel; use Grab or a motorbike for the tombs. In the evening take a Perfume River boat with Huế folk singing.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 2–3 triệu đồng (chưa tính vé máy bay), gồm vé tham quan Đại Nội và các lăng.','About 2–3 million ₫ per person for 2 days 1 night (flights not included), including Citadel and tomb tickets.'],
 tips:[['Tháng 10–12 là mùa mưa, nhớ mang áo mưa.','October–December is the rainy season; pack a raincoat.'],['Mua vé combo để tham quan nhiều di tích.','Buy a combo ticket for several monuments.'],['Mè xửng và tôm chua là quà Huế dễ mang.','Sesame candy and fermented shrimp are easy Huế gifts.']]
},
dn: {
 intro:['Đà Nẵng có biển đẹp, đồ ăn ngon và chỉ cần 45 phút là tới phố cổ Hội An lung linh đèn lồng. Mình hay chia chuyến đi làm hai: ngày tắm biển ở Đà Nẵng, tối lang thang Hội An.','Đà Nẵng has great beaches and food, and Hội An\'s lantern-lit old town is just 45 minutes away. I usually split the trip: beach days in Đà Nẵng, evenings wandering Hội An.'],
 move:[M('Máy bay','Flight','Sân bay Đà Nẵng nằm ngay trong thành phố, từ TP.HCM hoặc Hà Nội bay khoảng 1 giờ 20 phút.','Đà Nẵng airport is right in the city; about 1 h 20 min from Ho Chi Minh City or Hanoi.','Sân bay quốc tế Đà Nẵng'),
       M('Tàu hoả','Train','Ga Đà Nẵng nằm trên tuyến Bắc – Nam; từ Huế qua đèo Hải Vân khoảng 2,5–3 giờ.','Đà Nẵng Station is on the North–South line; about 2.5–3 hours from Huế over the Hải Vân Pass.','Ga Đà Nẵng')],
 around:['Trong Đà Nẵng đi Grab hoặc thuê xe máy. Đi Hội An khoảng 30 km, có xe đưa đón hoặc xe buýt; vào phố cổ thì đi bộ hoặc xe đạp.','Use Grab or a motorbike in Đà Nẵng. Hội An is about 30 km away by shuttle or bus; walk or cycle inside the old town.'],
 cost:['1 người, 3 ngày 2 đêm khoảng 3–4,5 triệu đồng (chưa tính vé máy bay).','About 3–4.5 million ₫ per person for 3 days 2 nights (flights not included).'],
 tips:[['Tháng 2–8 biển đẹp, ít mưa.','February–August brings calm seas and little rain.'],['Đêm rằm Hội An tắt đèn điện, thả hoa đăng rất đẹp.','On full-moon nights Hội An dims the lights for lanterns.'],['Mua mì Quảng khô về nấu cho cả nhà.','Take dried Quảng noodles home to cook.']]
},
kh: {
 intro:['Nha Trang là chuyến biển "an toàn" mình hay chọn: nước trong, đảo gần, hải sản tươi và đi lại dễ. Ở đây mình thích nhất là ra đảo buổi sáng và về ăn bún chả cá buổi chiều.','Nha Trang is my reliable beach trip: clear water, nearby islands, fresh seafood and easy logistics. My favourite rhythm is islands in the morning, fish-cake noodles in the afternoon.'],
 move:[M('Máy bay','Flight','Bay tới sân bay Cam Ranh, cách trung tâm khoảng 35 km (khoảng 45 phút).','Fly into Cam Ranh airport, about 35 km (45 minutes) from the centre.','Sân bay quốc tế Cam Ranh'),
       M('Tàu hoả','Train','Tàu từ TP.HCM tới ga Nha Trang khoảng 7–8 giờ, có cả chuyến đêm.','About 7–8 hours from Ho Chi Minh City to Nha Trang Station, including night trains.','Ga Nha Trang')],
 around:['Đi Grab, taxi hoặc thuê xe máy dọc đường Trần Phú. Ra đảo đi ca nô hoặc tàu tour từ cảng Cầu Đá.','Use Grab, taxis or a motorbike along Trần Phú. Reach the islands by speedboat or tour boat from Cầu Đá port.'],
 cost:['1 người, 3 ngày 2 đêm khoảng 3–5 triệu đồng (chưa tính vé máy bay), gồm tour đảo.','About 3–5 million ₫ per person for 3 days 2 nights (flights not included), including an island tour.'],
 tips:[['Tháng 1–8 biển êm, hợp lặn ngắm san hô.','January–August has calm water for snorkelling.'],['Mua yến sào ở cửa hàng có tem truy xuất.','Buy bird\'s nest only from shops with traceability labels.'],['Nho khô Ninh Thuận là món quà ngọt dễ mang.','Ninh Thuận raisins are an easy sweet gift.']]
},
ld: {
 intro:['Đà Lạt với mình là thành phố để chậm lại: sáng sương, trưa nắng dịu, tối se lạnh bên ly cà phê. Mỗi lần lên mình lại tìm được một con dốc, một quán nhỏ mới. Đây là lịch trình 3 ngày cho người lần đầu.','Đà Lạt is where I slow down: misty mornings, gentle noon sun, chilly evenings over coffee. Each visit I find a new slope or tiny café. Here is a 3-day plan for first-timers.'],
 move:[M('Máy bay','Flight','Bay tới sân bay Liên Khương, cách trung tâm khoảng 30 km (khoảng 40 phút).','Fly into Liên Khương airport, about 30 km (40 minutes) from town.','Sân bay Liên Khương'),
       M('Xe giường nằm / limousine','Sleeper bus / limousine','Từ TP.HCM khoảng 6–8 giờ, nhiều chuyến đêm.','About 6–8 hours from Ho Chi Minh City, with many overnight departures.','Bến xe Liên tỉnh Đà Lạt')],
 around:['Thuê xe máy là tiện nhất để lên các đồi chè, vườn hoa ngoại ô. Trong trung tâm đi bộ quanh hồ Xuân Hương hoặc gọi Grab.','A rented motorbike is easiest for tea hills and flower farms outside town. In the centre, walk around Xuân Hương Lake or use Grab.'],
 cost:['1 người, 3 ngày 2 đêm khoảng 3–4 triệu đồng (chưa tính vé máy bay).','About 3–4 million ₫ per person for 3 days 2 nights (flights not included).'],
 tips:[['Luôn mang áo ấm, tối có thể xuống dưới 15°C.','Always bring a jacket; evenings can dip below 15°C.'],['Tháng 11 là mùa dã quỳ vàng rực.','November is wild sunflower season.'],['Atiso, hồng treo gió và cà phê Cầu Đất là quà ngon.','Artichoke tea, air-dried persimmons and Cầu Đất coffee are great gifts.']]
},
dl: {
 intro:['Buôn Ma Thuột thơm mùi cà phê từ sáng sớm. Mình đến đây vì cà phê, nhưng ở lại vì thác nước, buôn làng Ê Đê và tiếng cồng chiêng. Đi 2–3 ngày là đủ cảm được Tây Nguyên.','Buôn Ma Thuột smells of coffee from dawn. I came for the coffee and stayed for the waterfalls, Ede villages and gongs. Two or three days is enough to feel the Central Highlands.'],
 move:[M('Máy bay','Flight','Bay tới sân bay Buôn Ma Thuột, cách trung tâm khoảng 8 km.','Fly into Buôn Ma Thuột airport, about 8 km from the centre.','Sân bay Buôn Ma Thuột'),
       M('Xe khách giường nằm','Sleeper bus','Từ TP.HCM khoảng 7–8 giờ, nhiều nhà xe chạy đêm.','About 7–8 hours from Ho Chi Minh City, many overnight buses.','Bến xe phía Bắc Buôn Ma Thuột')],
 around:['Thuê xe máy hoặc ô tô có tài xế để đi thác Dray Nur, hồ Lắk và buôn Đôn, các điểm cách nhau khá xa.','Rent a motorbike or a car with driver for Dray Nur falls, Lắk Lake and Buôn Đôn; sights are far apart.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 2–3 triệu đồng (chưa tính vé máy bay).','About 2–3 million ₫ per person for 2 days 1 night (flights not included).'],
 tips:[['Tháng 2–3 hoa cà phê nở trắng đồi.','In February–March coffee blossoms whiten the hills.'],['Mùa khô (tháng 11–4) đi thác dễ hơn.','The dry season (Nov–Apr) is better for waterfalls.'],['Mua cà phê rang mộc tại cơ sở rang xay địa phương.','Buy plain-roasted coffee from local roasters.']]
},
hcm: {
 intro:['Sài Gòn không có núi hay biển, nhưng có nhịp sống khiến mình mê: quán cóc vỉa hè, chợ đêm, những toà nhà cũ giữa phố mới. Đây là cách mình dẫn bạn bè đi Sài Gòn trong 2 ngày.','Saigon has no mountains or sea, but its rhythm hooks me: pavement stalls, night markets, old buildings among new towers. This is how I show friends around in 2 days.'],
 move:[M('Máy bay','Flight','Sân bay Tân Sơn Nhất nằm ngay trong thành phố, vào quận 1 khoảng 20–40 phút tuỳ giờ kẹt xe.','Tân Sơn Nhất airport is inside the city, 20–40 minutes to District 1 depending on traffic.','Sân bay Tân Sơn Nhất'),
       M('Tàu hoả','Train','Ga Sài Gòn là điểm cuối tuyến Bắc – Nam.','Saigon Station is the southern end of the North–South line.','Ga Sài Gòn')],
 around:['Tuyến Metro số 1 Bến Thành – Suối Tiên đi nhanh và mát. Ngoài ra đi Grab, xe buýt, hoặc đi bộ quanh khu trung tâm.','Metro Line 1 (Bến Thành–Suối Tiên) is fast and cool. Otherwise use Grab, buses, or walk the centre.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 2–3,5 triệu đồng (chưa tính vé máy bay).','About 2–3.5 million ₫ per person for 2 days 1 night (flights not included).'],
 tips:[['Mùa khô tháng 12–4 ít mưa, dễ đi chơi.','The dry season (Dec–Apr) is easiest for sightseeing.'],['Buổi trưa nóng, nên vào bảo tàng hoặc quán cà phê.','Midday is hot; head to a museum or café.'],['Muối Cần Giờ và khô cá dứa là quà biển gần thành phố.','Cần Giờ salt and dried catfish are local sea gifts.']]
},
ct: {
 intro:['Muốn thấy miền Tây thật thì phải dậy lúc 5 giờ sáng, ngồi xuồng ra chợ nổi Cái Răng, ăn tô hủ tiếu ngay trên ghe. Cần Thơ hiền, ồn ào vừa phải và đồ ăn thì rẻ mà ngon.','To see the real Mekong Delta, get up at 5 am, take a boat to Cái Răng floating market and eat noodles right on the water. Cần Thơ is gentle, lively and full of cheap, tasty food.'],
 move:[M('Xe khách / limousine','Coach / limousine','Từ TP.HCM khoảng 3–3,5 giờ, nhiều chuyến cả ngày.','About 3–3.5 hours from Ho Chi Minh City, departures all day.','Bến xe Trung tâm Cần Thơ'),
       M('Máy bay','Flight','Sân bay Cần Thơ có chuyến từ Hà Nội và một số tỉnh, cách trung tâm khoảng 10 km.','Cần Thơ airport has flights from Hanoi and other cities, about 10 km from the centre.','Sân bay quốc tế Cần Thơ')],
 around:['Đặt xuồng đi chợ nổi tại bến Ninh Kiều từ khoảng 5–5 giờ 30 sáng. Trong thành phố đi Grab hoặc thuê xe máy.','Book a boat to the floating market at Ninh Kiều pier around 5–5:30 am. Use Grab or a motorbike in town.'],
 cost:['1 người, 2 ngày 1 đêm khoảng 1,5–2,5 triệu đồng từ TP.HCM.','About 1.5–2.5 million ₫ per person for 2 days 1 night from Ho Chi Minh City.'],
 tips:[['Chợ nổi họp sớm, sau 8 giờ đã vãn.','The floating market winds down after 8 am.'],['Mùa nước nổi tháng 9–11 sông nước đẹp nhất.','Floating season (Sep–Nov) is the most beautiful.'],['Hủ tiếu khô Cái Răng là món quà mang về tự nấu.','Dried Cái Răng noodles are a gift to cook at home.']]
},
ag: {
 intro:['An Giang mùa nước nổi là thứ mình nhớ mãi: rừng tràm xanh mướt, xuồng len giữa bèo, và những bữa lẩu mắm thơm lừng ở Châu Đốc. Chuyến này mình đi chậm, ở lại 2 đêm cho đã.','Floating season in An Giang stays with me: emerald melaleuca forests, boats gliding through duckweed, and fragrant fermented-fish hotpot in Châu Đốc. I took it slow and stayed two nights.'],
 move:[M('Xe khách giường nằm','Sleeper bus','Từ TP.HCM tới Châu Đốc khoảng 5–6 giờ; từ Cần Thơ khoảng 2,5–3 giờ.','About 5–6 hours from Ho Chi Minh City to Châu Đốc; 2.5–3 hours from Cần Thơ.','Bến xe Châu Đốc'),
       M('Máy bay (đi Phú Quốc)','Flight (to Phú Quốc)','Muốn ra đảo Phú Quốc thì bay thẳng tới sân bay Phú Quốc từ TP.HCM hoặc Hà Nội.','For Phú Quốc island, fly direct from Ho Chi Minh City or Hanoi.','Sân bay quốc tế Phú Quốc')],
 around:['Thuê xe máy hoặc ô tô để đi núi Sam, rừng tràm Trà Sư (khoảng 30 km từ Châu Đốc). Vào rừng tràm đi xuồng máy rồi xuồng chèo.','Rent a motorbike or car for Sam Mountain and Trà Sư forest (about 30 km from Châu Đốc). Inside the forest, take a motorboat then a rowing boat.'],
 cost:['1 người, 3 ngày 2 đêm khoảng 2,5–3,5 triệu đồng từ TP.HCM (chưa tính Phú Quốc).','About 2.5–3.5 million ₫ per person for 3 days 2 nights from Ho Chi Minh City (Phú Quốc not included).'],
 tips:[['Đi tháng 9–11 để gặp mùa nước nổi.','Go in September–November for the floating season.'],['Lễ hội Bà Chúa Xứ núi Sam rất đông, nên đặt phòng sớm.','Bà Chúa Xứ festival gets very busy; book early.'],['Mắm thái, khô cá tra, đường thốt nốt là quà đặc trưng.','Pickled fish, dried pangasius and palm sugar are classic gifts.']]
}
};
