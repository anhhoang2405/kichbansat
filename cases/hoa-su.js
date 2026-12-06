// Sinh tự động bởi tools/make_case.py từ tools/vu-an/hoa-su.json — sửa file JSON rồi chạy lại.
window.KBS_CASES = window.KBS_CASES || {};
window.KBS_CASES["hoa-su"] = {
 "id": "hoa-su",
 "title": "Đêm cuối ở biệt thự Hoa Sứ",
 "brand": "Hoa Sứ",
 "tagline": "Đà Lạt, đêm Giáng sinh 1996. Mất điện, đứt dây điện thoại, đèo bị cây đổ chắn. Một xác chết trong thư phòng.",
 "hero": "Ai đã giết\nông chủ đồn điền?",
 "welcome": "Chào mừng đến biệt thự Hoa Sứ. Đêm nay... sẽ có người phải chết.",
 "map": "hoa-su",
 "mapTitle": "Sơ đồ biệt thự",
 "mapDetailCard": "V2-12",
 "players": 5,
 "minutes": 150,
 "difficulty": "Trung bình",
 "rules": [
  "Mỗi người chỉ thấy kịch bản của mình. Bạn được nói dối, trừ một điều: không được bịa nội dung một thẻ manh mối đã công khai.",
  "Ai không phải hung thủ thì kịch bản nói rõ điều đó. Hung thủ cũng được báo trong kịch bản.",
  "Thẻ bạn rút được là của bạn: tự quyết công khai cho cả bàn, giữ kín, hoặc trao cho người khác.",
  "Quản trò là máy: tự đọc lời dẫn, đếm giờ, mở vòng, phát thẻ và tính điểm. Khi mọi người bấm 'Sẵn sàng', vòng sẽ kết thúc sớm."
 ],
 "intro": [
  "Đà Lạt, đêm Giáng sinh 24/12/1996. Ông Lương Bá Thịnh, 64 tuổi, chủ đồn điền trà Thịnh Phát, được tìm thấy đã chết trong thư phòng lúc 23:30. Công an chỉ lên được khi trời sáng. Năm người trong biệt thự phải tìm ra ai đã ra tay trước bình minh.",
  "Bữa tối. 19:00, năm người ngồi vào bàn cùng ông Thịnh ở biệt thự Hoa Sứ. Giữa bữa, ông gõ ly và nói ba điều:",
  "\"9 giờ sáng mai luật sư Phạm từ Sài Gòn lên. Tôi sẽ lập di chúc mới.\"",
  "\"Trong nhà này có người đã phản bội tôi. Có những chuyện từ mười năm trước, Quân, con cũng phải được biết. Sáng mai mọi chuyện sẽ được nói ra.\"",
  "\"Tư, trước 11 giờ đêm nay mang cái bình Chu Đậu ở tủ kính hành lang vào thư phòng, mai luật sư xem để định giá.\"",
  "Bữa ăn kết thúc trong im lặng lúc 20:30. Ông Thịnh vào thư phòng như mọi tối.",
  "Cơn bão. 22:15 mưa trái mùa đổ xuống, gió rất lớn. 22:50 một cây thông đổ đè đường dây, cả biệt thự mất điện, điện thoại bàn cũng mất tín hiệu. 22:55 có tiếng đồ vỡ lớn ở tầng dưới. 23:30 cô Diệp hét lên: ông Thịnh nằm sấp trên sàn thư phòng, trước két sắt mở hé.",
  "Lời bác sĩ Hiền. Bác sĩ Hiền khám thi thể dưới ánh nến và kết luận: ông Thịnh bị đánh mạnh vào sau đầu, chết \"khoảng 15 đến 20 phút trước, người còn ấm\". Đồng hồ quả lắc trong thư phòng dừng ở 23:15.",
  "### Những điều ai cũng biết",
  "Sơ đồ biệt thự. Tầng 1: phòng khách (có lò sưởi, cầu thang chính lên tầng 2), phòng ăn, bếp (cửa sau ra vườn, phía sau là phòng chú Tư và nhà kho), thư phòng ở cánh đông (cửa sổ nhìn ra vườn), phòng cô Diệp ở cánh tây. Hành lang đông nối phòng khách với thư phòng, có tủ kính bày đồ cổ và chân cầu thang phụ lên tầng 2. Tầng 2: phòng vợ chồng ông Thịnh, phòng Quân, phòng dành cho khách (bác sĩ Hiền ngủ lại đêm nay). Nhà xe có máy phát điện nằm ở cuối vườn.",
  "Đồng hồ thư phòng. Đồng hồ quả lắc đánh chuông mỗi giờ và đánh 1 tiếng mỗi nửa giờ, nghe rõ khắp tầng 1. Cả nhà nhớ đã nghe chuông 10 giờ.",
  "Trang phục bữa tối. Đà Lạt tháng Chạp lạnh buốt, ông Thịnh mặc sơ mi trắng, gi-lê đen. Còn ai mặc gì, ai thay áo lúc nào, mỗi người tự nhớ trong kịch bản của mình.",
  "Đường sá. Cây đổ chắn đèo, không ai ra vào được biệt thự trong đêm."
 ],
 "characters": [
  {
   "id": "NV1",
   "name": "Lương Minh Quân",
   "short": "Quân",
   "age": 35,
   "gender": "nam",
   "role": "Con trai duy nhất của ông Thịnh",
   "look": "Áo khoác dạ nâu",
   "room": "Phòng Quân",
   "color": "#b9894f",
   "story": [
    "Tôi là Lương Minh Quân, ba mươi lăm tuổi, đứa con trai duy nhất của Lương Bá Thịnh. Người ta nhìn vào thì thấy một cậu ấm sắp thừa kế cả một đồn điền trà. Không ai thấy một thằng con lớn lên dưới cái bóng của người cha không bao giờ hài lòng, kể cả với bàn tay trái tôi dùng để cầm đũa. Ông từng trói tay trái tôi vào lưng ghế suốt một mùa hè để bắt tôi viết tay phải. Tôi vẫn thuận tay trái. Có lẽ đó là lần duy nhất tôi thắng ông.",
    "Mẹ tôi, bà Ngân, mất tháng 3 năm 1986, năm tôi hai mươi lăm tuổi. Giấy chứng tử ghi nhồi máu cơ tim, do chú Hiền ký. Chú Hiền là bạn thân của cha, cũng là người lớn duy nhất trong nhà này từng ngồi nghe tôi nói. Mẹ mất chưa đầy hai năm, cha cưới bà Lan, một ca sĩ phòng trà chỉ hơn tôi bảy tuổi. Tôi chưa bao giờ gọi bà ta là mẹ, và tôi tin bà ta cưới cha vì tiền. Chú Tư, người quản gia, là người đã nuôi tôi từ lúc còn đỏ hỏn. Còn cô thư ký Diệp mới vào làm tám tháng thì kín như bưng. Tôi từng buông vài câu đùa với cô, cô nhìn tôi như nhìn người lạ.",
    "Tôi biết người ta nói gì về mình: học kinh tế bỏ dở, làm ăn ở Sài Gòn thua lỗ, rồi sa vào bài bạc. Họ nói đúng. Có điều họ không biết tôi đã lún sâu tới đâu. Tôi nợ Hai Sẹo, chủ sòng ở Sài Gòn, sáu mươi cây vàng. Người của Hai Sẹo không đòi nợ bằng giấy tờ. Tháng trước, đường cùng, tôi làm cái việc mà đến giờ nghĩ lại vẫn còn run tay: tôi giả chữ ký của cha trên giấy ủy quyền bán hai mươi héc-ta đất trà ở Cầu Đất. Người mua đã đặt cọc ba mươi cây, tôi đem trả bớt nợ. Ngày 26 họ lên xem đất. Nếu cha biết trước ngày đó, ông sẽ không la mắng đâu. Ông sẽ gọi công an, và tôi sẽ đi tù vì tội giả mạo giấy tờ. Vì vậy chuyện này tôi phải giấu bằng mọi giá. Nói ra bây giờ, khi cha vừa chết, thì tôi chẳng khác gì tự đeo bảng \"tôi có động cơ giết người\" lên cổ.",
    "Bữa tối nay cha gõ ly và tuyên bố mai lập di chúc mới. Ông nói trong nhà có kẻ phản bội, có những chuyện từ mười năm trước mà \"Quân, con cũng phải được biết\". Tôi ngồi chết lặng. Tôi chắc chắn ông đã biết chuyện đất, còn \"chuyện mười năm trước\" thì tôi không hiểu ông ám chỉ điều gì.",
    "Ăn xong, khoảng 20:30, tôi ngồi đánh cờ tướng với chú Hiền ở phòng khách. Chú mặc chiếc áo len màu kem quen thuộc nhưng đi cờ lơ đễnh, tay cầm quân hơi run, thua tôi liền hai ván. Đến 21:30 chú bảo mệt rồi lên phòng. Tôi ngồi lại uống rượu một mình. 21:45 tôi lấy hết can đảm vào thư phòng xin cha ba mươi cây vàng để khất nợ. Cha đập bàn, hét to tới mức chắc cả nhà đều nghe: \"Mày sẽ không có một xu!\" Lúc ông quay lưng đi, tôi làm một việc hèn hạ: tôi nhét cây bút máy Parker vàng trên bàn của ông vào túi. Tôi cần một thứ làm tin với người của Hai Sẹo. 21:55 tôi đóng sầm cửa đi ra.",
    "Tôi quay về phòng khách uống tiếp. Lúc chuông đồng hồ thư phòng điểm 10 giờ, tôi thấy bà Lan bưng một cốc nước nóng đi về phía thư phòng. Khoảng 22:10 bà quay ra, đi thẳng lên lầu, mặt căng như dây đàn. Hai mươi phút sau, khi mưa đã trút xuống, tôi lẻn ra bằng cửa sau bếp, cánh cửa kẹt kêu một tiếng làm tôi giật mình, rồi đội mưa ra cổng sau. Từ 22:25 đến 22:35 tôi đứng dưới mưa với tay chân của Hai Sẹo. Tôi đưa hắn cây bút, van xin khất nợ đến Tết. Hắn cười khẩy, nổ xe máy bỏ đi.",
    "Trên đường về, khoảng 22:38 đến 22:41, tôi dừng lại dưới cửa sổ thư phòng. Tôi sợ cha phát hiện mất bút, muốn biết ông còn thức không. Qua khe rèm, đèn trong phòng vẫn sáng. Cha đang cúi xuống trước két sắt, và ngay sau lưng ông có một người đứng sát, mặc áo màu sáng. Kính mờ hơi nước, mưa táp vào mặt, tôi không thấy rõ ai. Tôi chỉ nghĩ cha đang bàn chuyện với ai đó rồi vội bỏ đi. Đến giờ tôi vẫn tự hỏi, giá lúc ấy tôi gõ cửa sổ thì sao. Nhưng nếu kể ra điều này, tôi sẽ phải giải thích vì sao lại có mặt ngoài vườn giữa đêm mưa, và câu chuyện sẽ kéo đến cây bút, đến Hai Sẹo, đến tờ giấy ủy quyền.",
    "22:45 tôi vào bếp bằng cửa sau, ướt sũng, giày bê bết bùn. Chú Tư và cô Diệp đang ngồi trong bếp. Tôi xin chú Tư đừng nói với ai, chú gật đầu như mọi lần chú bao che cho tôi từ hồi bé. 22:47 tôi lên phòng bằng cầu thang chính, thay quần áo, nhét đôi giày dưới gầm giường. 22:50 điện tắt phụt. 22:55 dưới nhà có tiếng đồ vỡ rất lớn.",
    "Tôi xuống phòng khách lúc 23:00. Chú Hiền đã ngồi đó, nhưng chú đã thay sang áo gi-lê xám. Bà Lan, chú Tư và cô Diệp cũng có mặt. Chú Tư nói lỡ tay làm vỡ bình trước cửa thư phòng. Bà Lan vội nói: \"Anh Thịnh chắc ngủ rồi, đừng làm phiền.\" Khoảng 23:05 bà nhờ tôi ra nhà xe nổ máy phát điện. Tôi ở đó một mình đến 23:25, máy hết dầu, không nổ. Tôi quay lại phòng khách được vài phút thì nghe cô Diệp hét lên ở thư phòng.",
    "Tôi không giết cha. Tôi hận ông, nhưng tôi không giết ông. Đêm nay tôi phải tìm ra ai đã làm, đồng thời giữ cho cái giá treo cổ mang tên tờ giấy ủy quyền không rơi xuống đầu mình."
   ],
   "missionsText": [
    "Bỏ phiếu trúng người thật sự đã giết ba tôi (+3 điểm).",
    "Giấu chuyện tôi giả chữ ký ba để bán 20 ha đất ở Cầu Đất. Tờ giấy ủy quyền đó cùng mảnh giấy nợ \"Hai Sẹo: 60 cây\" đang nằm trong phòng tôi, ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +2 điểm.",
    "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."
   ]
  },
  {
   "id": "NV2",
   "name": "Hà Thu Lan",
   "short": "Bà Lan",
   "age": 42,
   "gender": "nữ",
   "role": "Vợ kế, cưới năm 1988",
   "look": "Áo dài nhung đỏ đô",
   "room": "Phòng Lan",
   "color": "#a8323e",
   "story": [
    "Tôi là Hà Thu Lan, bốn mươi hai tuổi. Người ta gọi tôi là bà Thịnh, vợ kế của ông chủ đồn điền Thịnh Phát. Mười năm trước tôi còn đứng hát ở một phòng trà ở Sài Gòn, dưới ánh đèn vàng và những tràng vỗ tay. Năm 1988 tôi cưới anh Thịnh. Ai cũng bảo tôi đổi giọng hát lấy vàng. Có lẽ họ đúng một nửa. Nửa còn lại là tôi đã từng nghĩ mình được yêu. Chúng tôi không có con. Mấy năm nay, căn biệt thự này lạnh hơn cả sương Đà Lạt. Anh Thịnh nghiêm khắc, đa nghi, nhìn tôi như nhìn một món đồ trang trí đã cũ.",
    "Trong nhà này không ai đứng về phía tôi. Quân, con chồng tôi, không thèm giấu vẻ khinh bỉ. Chú Tư quản gia trung thành với Quân hơn với tôi. Còn cô thư ký Diệp trẻ trung, kín đáo, được anh Thịnh đối xử dịu dàng đến lạ. Tôi không ngây thơ đến mức không hiểu điều đó có thể có nghĩa là gì. Người duy nhất còn lịch sự với tôi là bác sĩ Hiền. Ông khám cho tôi, kê cho tôi thuốc an thần Diazepam 5 mg, mỗi tối một viên, vì đã nhiều năm tôi không ngủ được nếu không có nó.",
    "Tôi cũng có một điều để không ngủ được. Ba năm nay tôi có anh Khoa, một nhạc công ở Sài Gòn, người duy nhất còn nhìn tôi như một người đàn bà. Tôi đã rút dần khoảng bốn mươi cây vàng từ tiền của chồng để Khoa mở một phòng trà, cái phòng trà chúng tôi hứa sẽ cùng nhau đứng hát. Tháng trước tôi biết anh Thịnh thuê thám tử. Bản báo cáo nằm trong một phong bì vàng trong két sắt thư phòng. Tôi biết mã két là 1986, năm bà Ngân mất, vì từng đứng sau cửa nhìn anh mở. Nghĩ mà xem: ông ta dùng năm người vợ cũ chết làm mã két, còn tôi sống bên cạnh mười năm chẳng được nhớ đến. Nếu phong bì ấy đến tay luật sư, tôi sẽ ra đi tay trắng với cái danh đàn bà ngoại tình, lừa tiền chồng. Khoa cũng sẽ bị lôi vào. Còn nếu bây giờ người ta biết chuyện này, người vợ có tình nhân, sắp bị gạch tên khỏi di chúc, sẽ là người đầu tiên họ nhìn vào.",
    "Trong bữa tối, khi anh Thịnh nói \"trong nhà này có người đã phản bội tôi\", tôi biết đó là nói mình. Mai luật sư đến lúc 9 giờ. Tôi chỉ còn đêm nay.",
    "20:30 tôi về phòng trên tầng hai, viết dở một bức thư cho Khoa. 21:50 tôi xuống bếp tự pha một cốc trà gừng mật ong. Chú Tư đòi pha giúp, tôi gạt đi. Tôi quay lưng lại, đổ gói bột hai viên thuốc ngủ đã nghiền sẵn vào cốc, vo gói giấy ném vào sọt rác. Tôi không chắc lão Tư có thấy không. Kế hoạch rất đơn giản: anh Thịnh ngủ say, nửa đêm tôi vào mở két lấy phong bì vàng. Thuốc ngủ không giết ai. Tôi chỉ cần một đêm anh ta không mở mắt.",
    "22:00, lúc đi qua hành lang, tôi nghe chuông đồng hồ điểm 10 giờ và thấy Quân ngồi uống rượu ở phòng khách. Trong thư phòng, anh Thịnh nhấp vài ngụm rồi đặt cốc xuống, nhìn tôi: \"Ngày mai em sẽ biết anh biết những gì.\" 22:10 tôi ra về, cốc trà còn gần đầy. Tôi lo anh uống không đủ để ngủ say.",
    "Tôi lên phòng ngồi chờ trong bóng tối, tai dỏng từng tiếng động. Khoảng 22:25 tôi nghe cửa phòng bác sĩ Hiền, ngay đối diện phòng tôi, mở ra. Sàn gỗ kêu cót két theo bước chân đi về phía cầu thang phụ rồi xuống dưới. 22:50 điện vụt tắt. Đúng lúc ấy tôi nghe tiếng chân vội vã đi lên từ cầu thang phụ, rồi cánh cửa phòng đối diện đóng lại. Năm phút sau dưới nhà có tiếng đồ vỡ rất lớn.",
    "22:58 tôi cầm nến xuống phòng khách. Bác sĩ Hiền đã ngồi đó với cây đèn pin, mặc áo gi-lê xám. Tôi để ý vì lúc ăn tối ông mặc áo len màu kem. Ông bảo: \"Tôi vừa ở trên phòng xuống, mất điện quá.\" Rồi chú Tư bước vào, nói lỡ tay làm vỡ cái bình trước cửa thư phòng, gõ cửa mà không thấy ông chủ trả lời. Tim tôi thót lại. Tôi vội nói: \"Anh Thịnh chắc ngủ rồi, đừng làm phiền anh ấy.\" Tôi sợ ai bước vào cũng sẽ thấy cốc trà. 23:00 Quân và cô Diệp xuống. 23:05 tôi nhờ Quân ra nhà xe nổ máy phát, để bớt người mà lẻn vào thư phòng.",
    "Nhưng tôi không đi đâu được. Từ 23:05 đến 23:30 bác sĩ Hiền ngồi cạnh tôi bên lò sưởi, nói chuyện không ngừng, không rời tôi nửa bước. Hai lần ông nhìn đồng hồ đeo tay rồi nói to: \"Mới 11 giờ 10\", rồi \"11 giờ 15 rồi đấy\". Lúc ấy tôi chỉ thấy phiền. Rồi 23:30 cô Diệp hét lên.",
    "Tôi đã bỏ thuốc vào cốc trà của chồng. Nhưng tôi thề có trời, tôi không giết anh ấy. Giờ đây tôi phải chứng minh điều đó mà không để cái phong bì vàng bị mở ra trước mặt mọi người."
   ],
   "missionsText": [
    "Bỏ phiếu trúng người thật sự đã giết chồng tôi (+3 điểm).",
    "Giấu chuyện tôi qua lại với anh Khoa ở Sài Gòn. Anh Thịnh đã thuê thám tử theo dõi, bản báo cáo kèm ảnh chụp lén nằm trong phong bì màu vàng ở két sắt thư phòng, ở vòng điều tra 2 ai lục thư phòng là có thể rút được. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +2 điểm.",
    "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."
   ]
  },
  {
   "id": "NV3",
   "name": "Đỗ Văn Hiền",
   "short": "Bác sĩ Hiền",
   "age": 61,
   "gender": "nam",
   "role": "Bạn thân, bác sĩ riêng của gia đình 25 năm",
   "look": "Sơ mi kẻ, khoác áo len cardigan",
   "room": "Phòng Hiền",
   "color": "#cfc3a3",
   "story": [
    "Tôi là Đỗ Văn Hiền, sáu mươi mốt tuổi, bác sĩ. Cả vùng Đà Lạt này gọi tôi là \"ông bác sĩ hiền\", vừa theo tên, vừa theo tính. Hai mươi lăm năm tôi là bác sĩ riêng của nhà họ Lương. Tôi và Thịnh là bạn học từ thời còn đi chân đất. Vợ tôi mất đã lâu, tôi không có con, nên thằng Quân với tôi chẳng khác gì con ruột. Chính vì thế mà cái tội của tôi với nó mới nặng đến vậy.",
    "Tháng 3 năm 1986, bà Ngân, mẹ thằng Quân, lên cơn hen nặng giữa đêm. Tối hôm đó tôi đã uống rượu. Tôi vẫn đến, vẫn tiêm, và tôi tiêm nhầm liều gấp mười. Chị ấy đi trước khi trời sáng. Tôi ký giấy chứng tử ghi nhồi máu cơ tim bằng chính bàn tay đã cầm ống tiêm. Thịnh biết hết. Anh ta không tố cáo tôi. Anh ta làm điều còn tệ hơn: giữ lấy nó. Mười năm nay, hễ Thịnh cần một chữ ký bác sĩ là tôi phải ký. Năm 1989, một công nhân phun thuốc tên Nguyễn Văn Bảy chết vì ngộ độc thuốc trừ sâu ở đồn điền, và tôi đã ký tờ giấy ghi \"sốt rét\". Toàn bộ chuyện năm 1986 Thịnh cất trong một phong bì màu xanh, khóa trong két sắt thư phòng. Tôi sống mười năm như một con chó bị xích, và cái xích ấy nằm trong két.",
    "Việc tôi giấu không phải chỉ vì sợ đi tù. Nếu sự thật lộ ra, ba mươi năm làm nghề của tôi, từng ca đỡ đẻ, từng đêm thức trắng bên giường bệnh, sẽ chỉ còn lại một dòng: kẻ say rượu giết người rồi làm giấy tờ giả. Và thằng Quân, đứa duy nhất còn gọi tôi bằng hai tiếng \"chú Hiền\" bằng cả tấm lòng, sẽ biết người nó tin nhất đã giết mẹ nó. Điều đó tôi không chịu nổi.",
    "Trong bữa tối nay, Thịnh nói về \"những chuyện từ mười năm trước\" mà Quân phải được biết. Rồi anh ta ghé tai tôi: \"Mười giờ rưỡi qua thư phòng. Tôi có chuyện.\" Từ 20:30 đến 21:30 tôi ngồi đánh cờ với Quân ở phòng khách, trong chiếc áo len cardigan màu kem. Tôi không nhìn nổi ván cờ, tay cầm quân run lẩy bẩy, thua nó hai ván. 21:30 tôi viện cớ mệt để lên phòng và đi đi lại lại đến mòn cả sàn.",
    "22:25 tôi rời phòng, đi cầu thang phụ xuống hành lang đông để không ai thấy. 22:30 tôi bước vào thư phòng, đúng lúc đồng hồ quả lắc đánh một tiếng báo mười rưỡi. Thịnh nói anh ta bị ung thư gan, sống không quá nửa năm. Anh ta muốn nhẹ lòng trước khi chết, nên sáng mai sẽ nói hết chuyện năm 1986 và năm 1989 với Quân và luật sư. Tôi van xin anh ta. Ông bác sĩ sáu mươi mốt tuổi quỳ xuống van xin. Thịnh chỉ nói: \"Mười năm rồi, tôi không giữ nổi nữa. Sáng mai tôi nói với Quân.\" Anh ta muốn nhẹ lòng bằng cách đặt cả gánh nặng lên vai tôi.",
    "Khoảng 22:40, Thịnh mở két, cúi xuống cất phong bì xanh. Tôi không nhớ mình đã quyết định lúc nào. Tôi chỉ nhớ trong tay mình là chiếc chặn giấy bằng đồng hình con nghê trên bàn, và tôi đánh mạnh vào sau đầu anh ta, phía bên phải. Thịnh ngã xuống, bàn tay vớ lấy vạt áo len của tôi rồi buông ra. Tôi là bác sĩ, tôi biết anh ta đã đi ngay lúc ấy.",
    "Tám phút sau đó là tám phút tỉnh táo nhất đời tôi. Tôi lấy phong bì xanh, để mặc két mở. Tôi lau chặn giấy bằng khăn tay rồi ném xuống gầm bàn. Rồi tôi nhìn chiếc đồng hồ quả lắc và nghĩ ra cách cứu mình: tôi vặn kim tới 23:15, lấy một tờ giấy nháp trong sọt rác gấp lại chèn cho quả lắc đứng yên. Đến 23:15, tôi sẽ lo cho mình đang ngồi cạnh một ai đó.",
    "22:48 tôi ra khỏi thư phòng, lên cầu thang phụ. Tay tôi còn dính máu, có thể đã chạm vào tay vịn. Chiếc áo len đứt mất một cúc, vạt áo dính máu. Đầu cầu thang có cái tủ chăn khăn cả tầng hai dùng chung; tôi cởi áo, cuộn tròn, nhét tạm xuống đáy tủ dưới chồng khăn trải giường, định đêm khuya quay lại mang đi đốt. Vừa về tới phòng thì 22:50 điện tắt. Trong bóng tối tôi rửa tay, ném phong bì xanh vào lò sưởi nhỏ của phòng; vội quá, tôi không chắc nó đã cháy hết. Tôi khoác áo gi-lê xám. Tôi không dám quay lại tìm chiếc cúc. 22:52 tôi cầm đèn pin xuống phòng khách bằng cầu thang chính, ngồi xuống như một ông già bị mất điện làm tỉnh giấc.",
    "22:55 có tiếng vỡ ở phía thư phòng, tim tôi như ngừng đập. 22:58 bà Lan xuống, rồi Tư vào, nói làm vỡ bình trước cửa thư phòng và gõ cửa không ai trả lời. May thay bà Lan gạt đi: \"Anh Thịnh chắc ngủ rồi, đừng làm phiền.\" 23:00 Quân và cô Diệp xuống. Từ 23:05 tôi ngồi bên bà Lan cạnh lò sưởi, không rời bà nửa bước. Hai lần tôi nhìn đồng hồ đeo tay và nói to: \"Mới 11 giờ 10\", rồi \"11 giờ 15 rồi đấy\". 23:30 cô Diệp hét lên. Tôi quỳ xuống khám thi thể của người bạn mình vừa giết, và tuyên bố anh ta chết \"khoảng 15 đến 20 phút trước, người còn ấm\". Tôi ngửi thấy mùi thuốc an thần trong cốc trà gừng, mùi của chính thứ thuốc tôi kê cho bà Lan, và tôi nói to điều đó lên. Rồi lúc mọi người còn xúm quanh thi thể, tôi nói lên lấy túi thuốc. Tôi rẽ qua tủ khăn. Chiếc áo đã biến mất. Có ai đó trong căn nhà này đã cầm nó, và đang im lặng. Tôi không biết người đó là ai, cũng không biết người đó muốn gì ở tôi.",
    "Trước mặt mọi người, câu chuyện của tôi phải là: \"21:30 tôi lên phòng đọc sách, không ra khỏi phòng cho đến khi mất điện, 22:52 thì xuống phòng khách. Tối nay tôi không hề vào thư phòng.\" Ai hỏi về chiếc áo len, tôi sẽ nói bị đổ rượu nên thay. Nhưng tôi biết còn những kẽ hở: chiếc cúc áo không biết rơi ở đâu, chiếc áo len đã biến khỏi tủ khăn, không biết đang nằm trong tay ai, đống tro chưa cháy hết trong lò sưởi phòng tôi, phòng bà Lan nằm ngay đối diện, và có thể còn một vệt máu trên tay vịn cầu thang phụ. Tôi là người đã giết Lương Bá Thịnh, và không ai được biết điều đó. Đêm nay, đến khi trời sáng, tôi phải là ông bác sĩ hiền mà ai cũng tin."
   ],
   "missionsText": [
    "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+5 điểm).",
    "Khi bỏ phiếu, đa số mọi người tin rằng Thịnh chết sau lúc mất điện 22:50 (+2 điểm).",
    "Chuyện năm 1986 không bị lộ. Tôi đã đốt phong bì xanh trong lò sưởi nhỏ phòng mình nhưng có thể chưa cháy hết, ở vòng điều tra 2 ai lục phòng tôi là có thể thấy mảnh giấy còn sót. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +1 điểm."
   ],
   "culprit": true
  },
  {
   "id": "NV4",
   "name": "Tô Ngọc Diệp",
   "short": "Cô Diệp",
   "age": 28,
   "gender": "nữ",
   "role": "Thư ký riêng, mới làm 8 tháng",
   "look": "Sơ mi xanh, khoác áo len cardigan",
   "room": "Phòng Diệp",
   "color": "#4f7fa8",
   "story": [
    "Ở biệt thự Hoa Sứ, ai cũng gọi tôi là cô Diệp, thư ký Tô Ngọc Diệp, hai mươi tám tuổi, gõ máy chữ nhanh và ít nói. Không ai biết tên thật của tôi là Nguyễn Ngọc Diệp. Tôi lấy họ mẹ để không ai trong đồn điền này nhớ ra cái tên Nguyễn Văn Bảy.",
    "Ba tôi là công nhân phun thuốc ở đồn điền Thịnh Phát. Năm 1989, khi tôi hai mươi mốt tuổi, ba đi làm về sau một ca phun thuốc, nôn thốc nôn tháo, rồi co giật trên chiếc chõng tre. Mấy chú cùng tổ cũng ngã bệnh. Ba mất sau hai ngày. Giấy chứng tử ghi \"sốt rét\", chữ ký bác sĩ nguệch ngoạc đến mức tôi không đọc ra tên ai. Nhà tôi nhận hai cây vàng \"tiền phúng\" kèm lời dặn đừng nói lung tung. Mẹ tôi cầm hai cây vàng đó mà khóc, vì nhà nghèo quá nên không dám trả lại.",
    "Bảy năm sau, tôi học đánh máy, đổi họ, xin vào làm thư ký cho chính người đàn ông đã mua sự im lặng của nhà tôi. Tám tháng nay ngày nào tôi cũng gõ thư cho ông ta, pha trà cho ông ta, và chờ. Tôi tin hồ sơ về những công nhân ngã bệnh năm 1989 nằm trong két sắt thư phòng. Đó là thứ duy nhất có thể trả lại cho ba tôi một cái chết có tên thật. Tôi phải giấu mình là ai. Một đứa con gái đổi họ để lẻn vào nhà kẻ thù, đêm nay lại là người đầu tiên thấy xác ông ta: người ta chỉ cần biết đến đó là đã đủ kết tội tôi, không cần nghe thêm chữ nào.",
    "Kỳ lạ là ông Thịnh đối xử với tôi tốt đến lạ. Bà Lan vì thế mà nhìn tôi như nhìn kẻ thù. Cậu Quân từng tán tỉnh, tôi né đi. Chỉ có chú Tư quản gia là hiền lành, hay phần cơm cho tôi. Còn bác sĩ Hiền thì tôi chỉ biết là bác sĩ của gia đình.",
    "Tối nay trời lạnh, tôi khoác chiếc áo len cardigan màu kem mẹ đan cho, cúc sừng hai lỗ, mặc suốt bữa tối. 21:10, ông Thịnh gọi tôi vào thư phòng đọc cho tôi đánh máy tờ \"Việc sáng 25/12\". Có một dòng tôi nhớ nguyên: \"10:00 — Nói với Quân chuyện mẹ nó năm 1986. Bác sĩ Hiền phải có mặt.\" Tôi không hiểu chuyện 1986 là gì. Khi ông mở két cất bản chính, tôi thấy bên trong có ba phong bì: xanh, vàng và nâu. Phong bì nâu ghi \"Cầu Đất 1989\". Tim tôi đập mạnh đến mức tôi sợ ông nghe thấy. Tôi kịp nhìn ông xoay mã: 1, 9, 8, còn số cuối bị tay ông che mất. 21:40 ông cho tôi về.",
    "Tôi ngồi trong phòng mình ở cánh tây, nghe cậu Quân cãi nhau với cha từ 21:45 đến 21:55, nghe chuông 10 giờ. 22:33 tôi sang cánh đông xem ông Thịnh đã đi ngủ chưa, vì tôi định nửa đêm thử mã két. Từ 22:35 đến 22:37 tôi đứng nín thở ngoài cửa thư phòng. Tôi nghe giọng ông Thịnh, mệt mỏi: \"...Mười năm rồi, tôi không giữ nổi nữa. Sáng mai tôi nói với Quân.\" Rồi một giọng đàn ông khác, trầm và nhỏ, tôi chỉ nghe được \"...anh Thịnh... xin anh...\". Sợ bị bắt gặp, tôi rời đi. Nói ra điều này thì tôi phải thú nhận mình đứng nghe trộm, và người ta sẽ hỏi tại sao.",
    "22:38 tôi đi thẳng qua phòng ăn vào bếp, không gặp ai trên đường. Chú Tư đang ngồi cạnh bếp lò, ấm nước đang sôi, người chú phảng phất mùi rượu. Tôi xin nước nóng rồi ngồi lại nói chuyện cho tay bớt run. 22:45 cậu Quân vào từ cửa sau, ướt sũng, giày dính bùn, xin chú Tư đừng nói với ai. 22:47 tôi về phòng. 22:50 mất điện. 22:55 có tiếng đồ vỡ.",
    "23:00 tôi cầm đèn pin nhỏ xuống phòng khách. Mọi người đều ở đó, bác sĩ Hiền mặc áo gi-lê. Từ 23:10 đến 23:20 tôi nói là đi lấy thêm nến. Chú Tư bảo nến dự trữ để trong tủ chăn khăn ở đầu cầu thang phụ tầng hai. Tôi soi đèn pin vào tủ, và dưới chồng khăn trải giường bị nhét vội có một chiếc áo len cardigan màu kem cuộn tròn. Cỡ đàn ông, thiếu một cúc, vạt áo ướt và loang một vệt nâu sẫm. Cổ áo thêu chữ D. Tôi đứng lặng trong bóng tối. Cả tối nay chỉ có một người đàn ông mặc áo len kem, và người đó đã lặng lẽ đổi sang gi-lê xám. Tôi nhớ lại giọng đàn ông van xin trong thư phòng lúc 22:35. Tôi chưa biết chuyện gì đã xảy ra, nhưng tôi biết chiếc áo này có thể bẻ gãy một người. Tôi cuộn nó vào khăn quàng của mình, mang về phòng, nhét xuống đáy chiếc vali mây dưới gầm giường. Rồi tôi cởi áo len của mình vắt lên ghế, lấy hai cây nến, 23:20 quay lại phòng khách. 23:28 tôi nói sẽ mang nến cho ông chủ, thật ra là muốn biết ông đã ngủ say chưa. Cửa thư phòng không khóa. Ông nằm sấp cạnh két mở, đèn dầu trên bàn chưa thắp. Tôi chạm vào tay ông: đã lạnh. Tôi hét lên. Trong nửa phút trước khi mọi người chạy tới, tôi kịp liếc vào két: phong bì xanh đã mất, phong bì vàng và nâu vẫn còn. Phong bì của ba tôi nằm cách tay tôi một gang, và tôi đã không dám lấy. Khi mọi người lật thi thể, tôi thấy chiếc cúc áo trong tay ông. Lúc ấy tôi hiểu hết.",
    "Tôi không giết ông ta. Nhưng tôi sẽ không nói ra ai đã giết. Người đó vừa làm điều mà bảy năm nay tôi chỉ dám mơ. Và nếu ông ta bị bắt đêm nay vì tội giết ông Thịnh, chuyện năm 1989 sẽ chìm theo ông ta. Tôi cần ông ta còn tự do, và còn sợ tôi: chiếc áo dưới đáy vali là thứ một ngày nào đó sẽ buộc ông ta nói ra sự thật về những công nhân chết năm 1989. Đêm nay tôi phải che cho người đàn ông ấy, cầm được phong bì nâu, và không để ai biết tôi là con gái của ai."
   ],
   "missionsText": [
    "Cuối ván, bác sĩ Hiền không phải người bị cả bàn bỏ phiếu nhiều nhất (+3 điểm). Tôi không được điểm khi bầu trúng hung thủ.",
    "Lấy được phong bì màu nâu trong két sắt thư phòng (danh sách công nhân ngộ độc năm 1989 và giấy chứng tử của ba tôi), và cuối ván nó đang nằm trong tay tôi (+2 điểm).",
    "Giữ kín căn phòng của tôi: tấm ảnh ba tôi, giấy khai sinh và chiếc áo len giấu trong vali đều nằm trong phòng tôi, ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa chúng ra cho cả bàn xem, tôi được +1 điểm."
   ],
   "accomplice": true
  },
  {
   "id": "NV5",
   "name": "Mai Văn Tư",
   "short": "Chú Tư",
   "age": 58,
   "gender": "nam",
   "role": "Quản gia, làm cho nhà họ Lương 32 năm",
   "look": "Áo đen quản gia",
   "room": "Phòng Tư",
   "color": "#6f7a68",
   "story": [
    "Tôi là Mai Văn Tư, năm mươi tám tuổi, quản gia nhà họ Lương. Tôi vào làm ở đây từ năm hai mươi sáu tuổi, tính đến nay đã ba mươi hai năm. Tôi thuộc từng tiếng kẹt của cánh cửa, từng bậc thang kêu cót két, từng tiếng chuông của chiếc đồng hồ quả lắc trong thư phòng. Tối nào đúng 18 giờ tôi cũng lên dây nó và chỉnh giờ theo đài, rồi ghi vào sổ công việc. Hai chục năm nay nó chưa sai một phút.",
    "Cậu Quân do tay tôi bế từ lúc còn đỏ hỏn. Bà Ngân mất rồi, ông chủ bận bịu, nên cậu lớn lên bên cạnh tôi nhiều hơn bên cha. Cậu hư thì tôi biết, nhưng với tôi cậu vẫn là thằng bé hay trốn ra vườn trà. Ông chủ nghiêm khắc, nhưng ông từng cưu mang tôi lúc khó, cái ơn ấy tôi chưa bao giờ quên. Bà Lan thì tôi không ưa, người đàn bà bước vào nhà khi mộ bà Ngân cỏ còn chưa xanh. Bác sĩ Hiền thì tôi quen mấy chục năm. Cô Diệp hiền lành, dễ mến, tôi hay để phần cơm cho cô.",
    "Vợ tôi mất sớm, con trai tôi mất vì tai nạn, để lại thằng Bin. Năm 1994 thằng Bin bị bệnh tim, bác sĩ nói phải mổ ở Sài Gòn, không mổ thì không qua nổi năm. Tôi không có tiền. Tôi cũng không dám hỏi ông chủ, vì cả đời ông chưa cho ai vay một đồng. Thế là tôi làm cái việc cả đời tôi chưa từng nghĩ mình sẽ làm. Tôi lén đem bán chiếc bình men lam Chu Đậu thế kỷ 15 trong tủ kính hành lang cho một tay buôn đồ cổ, được mười tám cây vàng, rồi đặt vào đó một chiếc bình giả làm ở Bát Tràng. Thằng Bin được mổ, giờ nó chạy nhảy khỏe mạnh. Hai năm không ai hay biết. Đêm nào tôi cũng đi ngang cái tủ kính đó và cúi mặt xuống.",
    "Nếu chuyện này lộ ra, tôi thành thằng ăn cắp già trước mặt cậu Quân. Tôi sẽ đi tù, thằng Bin không còn ai nuôi. Chưa kể, đêm nay ông chủ chết, mà tôi lại là người đập vỡ cái bình ngay trước cửa thư phòng. Người ta sẽ chẳng cần hỏi thêm gì.",
    "Tối nay trong bữa ăn, ông chủ nói trước mặt mọi người: \"Tư, trước 11 giờ đêm nay mang cái bình Chu Đậu vào thư phòng, mai luật sư xem để định giá.\" Tôi cầm muôi canh mà tay run. Một người biết xem đồ cổ chỉ cần lật đáy bình là biết. 21:00 tôi mang ấm trà vào thư phòng, ông dặn lại lần nữa: \"Trước 11 giờ mang cái bình vào đây.\" Tôi quyết định rồi: cái bình sẽ \"vô tình\" vỡ.",
    "Tôi rửa bát đến 21:50 thì bà Lan xuống bếp tự pha trà gừng, không cho tôi đụng tay vào. Tôi thấy bà lấy từ túi áo ra một gói giấy nhỏ, quay lưng về phía tôi. Từ 22:00 đến 22:30 tôi ngồi trong phòng riêng sau bếp, uống mấy chén rượu cho có gan. 22:00 nghe chuông đồng hồ. 22:20 nghe cửa sau bếp kẹt mở, có ai đó ra ngoài. 22:30 tôi ra bếp đun nước. 22:38 cô Diệp vào xin nước nóng rồi ngồi lại nói chuyện, cô có vẻ bồn chồn lắm. 22:45 cậu Quân vào cửa sau, ướt như chuột lột, giày đầy bùn, xin tôi đừng nói với ai. Tôi gật đầu, như mọi lần. 22:47 cô Diệp về phòng, cậu Quân lên lầu, tôi ngồi lại một mình.",
    "22:50 mất điện. Tôi nghĩ trời giúp mình. 22:52 tôi thắp nến, lên hành lang đông, lấy cái bình trong tủ kính. 22:55, trước cửa thư phòng, tôi buông tay cho nó rơi xuống sàn đá. Tiếng vỡ vang cả nhà. Tôi gõ cửa: \"Ông ơi, con lỡ tay làm vỡ bình.\" Không ai trả lời. Khe cửa tối om, không một tia sáng. Tôi nghĩ ông đã ngủ nên không dám mở cửa. Giờ nghĩ lại, giá lúc ấy tôi mở cửa ra...",
    "22:58 tôi về phòng khách. Bác sĩ Hiền mặc áo gi-lê ngồi đó cùng bà Lan. Bà Lan bảo đừng làm phiền ông chủ. 23:00 cậu Quân và cô Diệp xuống. Chính lúc ấy tôi thấy có gì đó sai: đáng lẽ phải có chuông 11 giờ từ thư phòng vọng ra, vậy mà cả nhà ngồi đó không ai nghe thấy gì. Cái đồng hồ ấy chưa bao giờ sai. Từ 23:05 đến 23:25 tôi ra nhà kho sau bếp tìm đèn bão, một mình, lục mãi mới thấy. 23:25 tôi quay lại phòng khách, năm phút sau thì nghe cô Diệp hét.",
    "Tôi không giết ông chủ. Tôi là kẻ trộm, nhưng không phải kẻ giết người. Đêm nay tôi phải giữ kín chuyện cái bình, và bằng mọi giá không để ai đổ tội cho cậu Quân."
   ],
   "missionsText": [
    "Bỏ phiếu trúng người thật sự đã giết ông chủ (+3 điểm).",
    "Giấu chuyện tôi lén bán chiếc bình men lam Chu Đậu của ông chủ để lấy tiền mổ tim cho thằng cháu. Tờ biên nhận bán bình và giấy ra viện của cháu đang nằm trong phòng tôi, ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa chúng ra cho cả bàn xem, tôi được +2 điểm.",
    "Bảo vệ cậu Quân: cuối ván, cậu ấy không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."
   ]
  }
 ],
 "locations": {
  "r1": [
   "Thư phòng",
   "Hành lang đông",
   "Vườn",
   "Phòng khách",
   "Bếp"
  ],
  "r2": [
   "Thư phòng",
   "Phòng Quân",
   "Phòng Lan",
   "Phòng Hiền",
   "Phòng Diệp",
   "Phòng Tư",
   "Hành lang tầng 2"
  ]
 },
 "roomOwner": {
  "Phòng Quân": "NV1",
  "Phòng Lan": "NV2",
  "Phòng Hiền": "NV3",
  "Phòng Diệp": "NV4",
  "Phòng Tư": "NV5"
 },
 "cards": {
  "scene": [
   {
    "id": "V1-01",
    "star": false,
    "loc": "Thư phòng",
    "title": "Thi thể",
    "text": "Ông Thịnh nằm sấp trước két sắt mở hé, đầu hướng vào két. Vết thương sâu ở sau đầu, lệch về bên phải. Không có dấu vật lộn. Dưới gầm bàn có chiếc chặn giấy bằng đồng hình con nghê, nặng chừng 1,5 kg, đáy dính máu, có vẻ đã bị lau qua. Két sắt mở hé, bên trong còn một phong bì vàng và một phong bì nâu; ngăn trên có một vệt sạch bụi hình chữ nhật cỡ một phong bì, như vừa có thứ bị lấy đi.",
    "kind": "Then chốt",
    "gm": "Bị đánh từ phía sau, vết bên phải: người ra tay thuận tay phải. Quân thuận tay trái. Thứ bị lấy khỏi két là phong bì xanh (chuyện năm 1986)."
   },
   {
    "id": "V1-02",
    "star": false,
    "loc": "Thư phòng",
    "title": "Đồng hồ quả lắc",
    "text": "Kim chỉ 23:15. Quả lắc đứng yên; giữa quả lắc và thành hộp có chèn một mẩu giấy gấp nhỏ. Mặt kính nguyên, đồng hồ không đổ.",
    "kind": "Then chốt",
    "gm": "Đồng hồ bị dừng có chủ ý. Giờ 23:15 là giả."
   },
   {
    "id": "V1-03",
    "star": false,
    "loc": "Thư phòng",
    "title": "Đèn dầu",
    "text": "Trên bàn có đèn dầu đầy dầu, bấc trắng chưa từng cháy. Hộp diêm bên cạnh còn nguyên, chưa que nào bị quẹt. Lò sưởi đã tắt, tro nguội.",
    "kind": "Then chốt",
    "gm": "Nếu ông Thịnh còn sống và còn thức lúc mất điện 22:50, ông đã thắp đèn."
   }
  ],
  "r1": [
   {
    "id": "V1-04",
    "star": false,
    "loc": "Thư phòng",
    "title": "Cốc trà gừng",
    "text": "Cốc trà gừng mật ong còn khoảng ba phần tư. Đáy có cặn bột trắng, mùi đắng của thuốc.",
    "kind": "Nhiễu",
    "gm": "Có thuốc ngủ của Lan, nhưng ông Thịnh chỉ uống vài ngụm, không đủ ngủ say."
   },
   {
    "id": "V1-06",
    "star": false,
    "loc": "Thư phòng",
    "title": "Bản đánh máy",
    "text": "Tờ \"VIỆC SÁNG 25/12\": 9:00 Luật sư Phạm, ký di chúc mới, đưa luật sư phong bì vàng. 10:00 Nói với Quân chuyện mẹ nó năm 1986, bác sĩ Hiền phải có mặt. 11:00 Tư: chuyện cái bình. 14:00 Gọi Cầu Đất hỏi lô đất 20 ha, ai đã đến xem? Phong bì nâu: gửi luật sư mang về Sài Gòn.",
    "kind": "Động cơ",
    "gm": "Cho cả năm người một động cơ."
   },
   {
    "id": "V1-08",
    "star": false,
    "loc": "Hành lang đông",
    "title": "Mảnh bình vỡ",
    "text": "Mảnh gốm men lam vương đầy sàn trước cửa thư phòng, có vài giọt sáp nến. Một mảnh đáy in mực xanh: \"Bát Tràng 1993\".",
    "kind": "Động cơ",
    "gm": "Bình Chu Đậu thế kỷ 15 là đồ giả. Trỏ về Tư."
   },
   {
    "id": "V1-09",
    "star": false,
    "loc": "Hành lang đông",
    "title": "Cầu thang phụ",
    "text": "Trên tay vịn cầu thang phụ (nối hành lang đông với tầng 2), ngang tầm tay có một vệt nâu đỏ nhỏ đã khô.",
    "kind": "Then chốt",
    "gm": "Hung thủ rời hiện trường lên tầng 2. Tầng 2 có phòng Lan, Quân, Hiền."
   },
   {
    "id": "V1-10",
    "star": false,
    "loc": "Vườn",
    "title": "Dấu giày",
    "text": "Dưới cửa sổ thư phòng có dấu giày nam cỡ lớn in trên bùn đỏ, mũi giày quay vào cửa sổ, rồi đi tiếp về phía cửa sau bếp. Cửa sổ vẫn cài chốt từ bên trong, rèm hở một khe, bậu cửa khô ráo: người này chỉ đứng ngoài nhìn vào.",
    "kind": "Nhiễu",
    "gm": "Của Quân, lúc nhìn trộm qua khe rèm. Cửa cài trong nên không ai vào thư phòng từ vườn."
   },
   {
    "id": "V1-11",
    "star": false,
    "loc": "Vườn",
    "title": "Cổng sau",
    "text": "Ở cổng sau có một đầu lọc thuốc lá Jet còn mới, đúng loại Quân hút cả tối ở phòng khách, và vết bánh xe máy lạ trên đất ướt, như vừa có người đi xe máy tới rồi quay về.",
    "kind": "Nhiễu",
    "gm": "Quân ra cổng sau gặp người đòi nợ (Hai Sẹo). Nối với giấy nợ ở phòng Quân."
   },
   {
    "id": "V1-13",
    "star": false,
    "loc": "Bếp",
    "title": "Sổ công việc của chú Tư",
    "text": "\"24/12. 18:00 lên dây, chỉnh giờ đồng hồ thư phòng theo đài, đúng giờ. Đồng hồ đánh chuông mỗi giờ, một tiếng mỗi nửa giờ.\"",
    "kind": "Then chốt",
    "gm": "Đồng hồ chạy đúng. Nếu chạy đến 23:15 thì phải có chuông 23:00, mà không ai nghe."
   },
   {
    "id": "V1-14",
    "star": false,
    "loc": "Phòng khách",
    "title": "Gói giấy cạnh lò sưởi",
    "text": "Trong sọt rác cạnh lò sưởi phòng khách có một gói giấy nhỏ vo tròn, còn dính bột trắng. Giấy in tên một nhà thuốc ở Đà Lạt và dòng \"Đơn của bà Hà Thu Lan\".",
    "kind": "Nhiễu",
    "gm": "Lan bỏ thuốc ngủ vào trà gừng lúc 22:00 khi đi ngang phòng khách. Thuốc làm ông Thịnh buồn ngủ, không phải thứ giết ông."
   },
   {
    "id": "V1-15",
    "star": false,
    "loc": "Hành lang đông",
    "title": "Tủ kính",
    "kind": "Động cơ",
    "text": "Tủ kính ở hành lang đông còn một chỗ trống trên đế gỗ, tấm nhãn đồng ghi \"Bình men lam Chu Đậu, thế kỷ 15\". Chốt tủ có vết cạy cũ đã được đánh xi che lại. Lớp bụi dưới đế bình mỏng hơn hẳn các ngăn khác, như chiếc bình từng bị nhấc ra rồi đặt cái khác vào.",
    "gm": "Bình thật đã bị đánh tráo từ lâu. Cùng mảnh \"Bát Tràng 1993\" chỉ về bí mật của Tư."
   },
   {
    "id": "V1-16",
    "star": false,
    "loc": "Bếp",
    "title": "Hai chiếc chén",
    "kind": "Hỗ trợ",
    "text": "Trên bàn bếp có ấm nước gần cạn và hai chiếc chén: một chén nước gừng còn vết son môi nhạt, một chén rượu thuốc. Hai chiếc ghế kéo sát nhau cạnh bếp lò. Cây nến trên bàn cháy dở, sáp chảy thành vệt dài.",
    "gm": "Diệp và Tư ngồi cùng nhau trong bếp từ 22:38 đến 22:47, làm chứng cho nhau đúng lúc án mạng xảy ra."
   }
  ],
  "twist": [
   {
    "id": "T-01",
    "star": false,
    "loc": "Thư phòng",
    "title": "Lật thi thể",
    "text": "Khi lật thi thể để đặt lên sofa, mọi người thấy dưới ngực ông Thịnh một chiếc cúc áo bằng sừng màu nâu nhạt, loại 2 lỗ, còn dính vài sợi len màu kem. Tay phải ông nắm chặt.",
    "kind": "Then chốt",
    "gm": "Cúc áo len cardigan của Hiền."
   },
   {
    "id": "T-02",
    "star": false,
    "loc": "Thư phòng",
    "title": "Thư bệnh viện",
    "text": "Trong túi áo gi-lê của ông Thịnh: thư của Bệnh viện Chợ Rẫy, ngày 2/12/1996: \"Ung thư gan giai đoạn cuối, tiên lượng 3 đến 6 tháng.\"",
    "kind": "Động cơ",
    "gm": "Giải thích vì sao ông muốn nói hết sự thật. Hiền không phải người khám cho ông."
   },
   {
    "id": "T-03",
    "star": false,
    "loc": "Thư phòng",
    "title": "Bản nháp di chúc mới",
    "text": "Trong ngăn kéo bàn: \"Quân thừa kế đồn điền, với điều kiện không bán đất trong 10 năm. Lan: căn nhà ở Sài Gòn, không gì thêm. Một phần ba vàng và tiền: cho con gái của Nguyễn Văn Bảy, công nhân đồn điền mất năm 1989, để chuộc lỗi. Tư: 5 cây vàng cho thằng Bin chữa bệnh.\"",
    "kind": "Động cơ",
    "gm": "Bất ngờ cho Diệp và Tư. Lan mất gần hết."
   }
  ],
  "r2": [
   {
    "id": "V2-01",
    "star": true,
    "loc": "Thư phòng",
    "title": "Sổ tay da",
    "text": "Rơi khuất dưới gầm bàn. Trang cuối, nét bút máy: \"24/12. 22h30 — D. Phải nói cho xong, trước khi Quân nghe từ người khác.\"",
    "kind": "Then chốt",
    "gm": "D là \"Doctor\", cách ông Thịnh gọi bác sĩ Hiền. Người chơi dễ nghĩ D là Diệp, nhưng lúc 22:30 Diệp ở cánh tây, 22:35 mới đứng ngoài cửa và nghe thấy giọng đàn ông van xin."
   },
   {
    "id": "V2-02",
    "star": false,
    "loc": "Thư phòng",
    "title": "Mẩu giấy chèn quả lắc",
    "text": "Mở ra là một tờ nháp đánh máy bị vò, cùng nội dung tờ \"Việc sáng 25/12\" nhưng gõ sai vài chữ. Sọt rác thư phòng còn mấy tờ giống hệt.",
    "kind": "Nhiễu",
    "gm": "Kẻ chỉnh đồng hồ dùng giấy có sẵn tại chỗ. Dễ khiến người chơi nghi Diệp."
   },
   {
    "id": "V2-03",
    "star": false,
    "loc": "Thư phòng",
    "title": "Phong bì vàng",
    "text": "Báo cáo thám tử: bà Lan thường xuyên gặp anh Khoa, nhạc công ở Sài Gòn; ba năm qua chuyển cho anh ta khoảng 40 cây vàng.",
    "kind": "Động cơ",
    "gm": "Bí mật của Lan."
   },
   {
    "id": "V2-04",
    "star": false,
    "loc": "Thư phòng",
    "title": "Phong bì nâu",
    "text": "Ghi \"Cầu Đất 1989\". Danh sách 7 công nhân ngộ độc sau đợt phun thuốc tháng 8/1989, một người chết: Nguyễn Văn Bảy. Kèm bản sao giấy chứng tử ghi \"sốt rét\", chữ ký: BS Đỗ Văn Hiền.",
    "kind": "Động cơ",
    "gm": "Nối Hiền với chuyện 1989, cho thấy ông Thịnh nắm thóp Hiền."
   },
   {
    "id": "V2-05",
    "star": false,
    "loc": "Phòng Quân",
    "title": "Giày và áo khoác",
    "text": "Dưới gầm giường: đôi giày da cỡ 42 ướt sũng, đế bám bùn đỏ. Áo khoác dạ nâu treo trên ghế, ướt, đủ cúc (cúc sừng 4 lỗ). Đồng hồ đeo tay trên bàn, dây mòn theo kiểu đeo tay phải.",
    "kind": "Hỗ trợ",
    "gm": "Quân ra vườn. Cúc 4 lỗ khác cúc ở T-01. Đeo đồng hồ tay phải: thuận tay trái."
   },
   {
    "id": "V2-06",
    "star": false,
    "loc": "Phòng Quân",
    "title": "Giấy ủy quyền",
    "text": "Giấy ủy quyền bán 20 ha đất ở Cầu Đất ngày 10/12/1996, ký tên Lương Bá Thịnh, nét chữ ký nghiêng khác thường. Kèm mảnh giấy: \"Hai Sẹo: 60 cây. Hạn cuối Tết.\"",
    "kind": "Động cơ",
    "gm": "Bí mật của Quân."
   },
   {
    "id": "V2-07",
    "star": false,
    "loc": "Phòng Lan",
    "title": "Vỉ thuốc và thư",
    "text": "Vỉ Diazepam 5 mg, đơn của BS Đỗ Văn Hiền, vỉ mới mở hôm qua đã mất 3 viên. Thư viết dở: \"Anh Khoa yêu, sau Tết em sẽ rời khỏi ngôi nhà này. Chỉ cần lấy lại được cái phong bì...\"",
    "kind": "Động cơ",
    "gm": "1 viên đêm qua, 2 viên tối nay."
   },
   {
    "id": "V2-08",
    "star": false,
    "loc": "Phòng Hiền",
    "title": "Lò sưởi nhỏ",
    "text": "Tro giấy còn hơi ấm. Một mảnh chưa cháy hết: \"...bà Ngân... tiêm... gấp mười lần liều...\" và \"...3/1986...\", cạnh đó là một góc phong bì màu xanh.",
    "kind": "Then chốt",
    "gm": "Phong bì xanh bị lấy từ két đã được đốt ở đây."
   },
   {
    "id": "V2-09",
    "star": false,
    "loc": "Hành lang tầng 2",
    "title": "Tủ khăn đầu cầu thang",
    "text": "Tủ đựng chăn khăn ở đầu cầu thang phụ, cả tầng hai dùng chung. Chồng khăn trải giường dưới đáy bị xáo tung như có ai vừa lôi vật gì ra. Kẹt ở bản lề cánh tủ có một sợi len màu kem, và một vệt nâu nhỏ trên chiếc khăn dưới cùng.",
    "kind": "Hỗ trợ",
    "gm": "Áo len của Hiền từng được giấu tạm ở đây sau 22:48. Lúc 23:10 Diệp đi lấy nến thì thấy và mang đi."
   },
   {
    "id": "V2-10",
    "star": false,
    "loc": "Phòng Diệp",
    "title": "Ảnh và giấy tờ",
    "text": "Ảnh một người đàn ông mặc áo công nhân Thịnh Phát, mặt sau ghi \"Ba — Cầu Đất 1988\". Giấy khai sinh: Nguyễn Ngọc Diệp, cha Nguyễn Văn Bảy, mẹ Tô Thị Hạnh. Sổ tay ghi \"1 9 8 ?\". Đèn pin và đôi găng tay vải để sẵn. Trên lưng ghế vắt một chiếc áo len cardigan màu kem cỡ nhỏ, cúc sừng 2 lỗ, đủ cả năm cúc, khô và sạch. Dưới gầm giường, trong chiếc vali mây khép hờ, có một chiếc áo len cardigan màu kem khác bọc trong khăn quàng: cỡ lớn kiểu đàn ông, thiếu cúc thứ ba từ trên xuống, các cúc còn lại bằng sừng 2 lỗ, vạt phải có vết nâu sẫm đã bị chà nước. Trong cổ áo thêu một chữ D nhỏ bằng chỉ nâu.",
    "kind": "Then chốt",
    "gm": "Diệp là con ông Bảy và định mở két. Áo của Diệp là chiếc cỡ nhỏ còn đủ cúc. Chiếc cỡ lớn thiếu cúc là áo Hiền: Diệp thấy trong tủ khăn lúc 23:10, đoán ra hung thủ và giấu đi. Diệp là đồng phạm che giấu, không giết người. Chữ D là \"Doctor\". Khớp với cúc ở T-01."
   },
   {
    "id": "V2-11",
    "star": false,
    "loc": "Phòng Tư",
    "title": "Biên nhận",
    "text": "Biên nhận viết tay: \"Nhận bình men lam Chu Đậu, 18 cây vàng, 6/1994.\" Kèm giấy ra viện Bệnh viện Nhi Đồng 1 của bé Mai Văn Bin, mổ tim tháng 7/1994.",
    "kind": "Động cơ",
    "gm": "Bí mật của Tư."
   },
   {
    "id": "V2-12",
    "star": true,
    "loc": "Hành lang tầng 2",
    "title": "Vị trí các phòng",
    "text": "Cửa phòng bà Lan và phòng khách của bác sĩ Hiền đối diện nhau, cách đầu cầu thang phụ ba bước. Sàn gỗ thông cũ, bước lên là kêu cót két. Ngồi trong phòng bà Lan nghe rõ ai đi lại ngoài hành lang.",
    "kind": "Hỗ trợ",
    "gm": "Củng cố lời khai của Lan về tiếng bước chân 22:25 và 22:50."
   }
  ]
 },
 "phases": [
  {
   "key": "intro",
   "name": "Mở màn",
   "minutes": 6,
   "ambience": "storm",
   "scene": "Biệt thự Hoa Sứ, 23:30",
   "narrate": "intro",
   "help": "Nghe quản trò kể lại đêm hôm ấy. Đọc kỹ luật chơi bên dưới."
  },
  {
   "key": "read",
   "name": "Đọc kịch bản",
   "minutes": 20,
   "ambience": "clock",
   "scene": "Mỗi người một góc tối",
   "narrate": "read",
   "showScript": true,
   "help": "Đọc kỹ kịch bản riêng của bạn. Không nói chuyện. Ghi lại các mốc giờ vào sổ tay."
  },
  {
   "key": "intros",
   "name": "Tự giới thiệu và lời khai",
   "minutes": 15,
   "ambience": "fire",
   "scene": "Phòng khách, bên lò sưởi",
   "narrate": "intros",
   "spotlight": {
    "seconds": 120,
    "startAtRemaining": null,
    "label": "Lời khai"
   },
   "help": "Lần lượt từng người tự giới thiệu và khai mình ở đâu từ 20:30 đến 23:30. Khi đến lượt, bấm 'Tôi nói xong' để chuyển người."
  },
  {
   "key": "search1",
   "name": "Điều tra vòng 1",
   "minutes": 20,
   "ambience": "storm",
   "scene": "Tầng một, dưới ánh nến",
   "narrate": "search1",
   "reveal": "scene",
   "search": {
    "round": "r1",
    "perPlayer": 2,
    "ownRoom": true
   },
   "help": "Mỗi người được 2 lượt lục soát. Chọn một địa điểm để rút thẻ trên cùng."
  },
  {
   "key": "talk1",
   "name": "Thảo luận 1",
   "minutes": 25,
   "ambience": "fire",
   "scene": "Phòng khách",
   "narrate": "talk1",
   "help": "Thảo luận tự do. Bạn có thể nhắn riêng cho một người."
  },
  {
   "key": "search2",
   "name": "Điều tra vòng 2",
   "minutes": 20,
   "ambience": "storm",
   "scene": "Gần 1 giờ sáng",
   "narrate": "search2",
   "reveal": "twist",
   "search": {
    "round": "r2",
    "perPlayer": 2,
    "ownRoom": false
   },
   "revealStarsAtEnd": true,
   "help": "Các phòng riêng và hành lang tầng 2 đã mở. Mỗi người 2 lượt, không được lục phòng của chính mình."
  },
  {
   "key": "talk2",
   "name": "Thảo luận 2 và kết luận",
   "minutes": 25,
   "ambience": "clock",
   "scene": "Trời sắp sáng",
   "narrate": "talk2",
   "hints": true,
   "spotlight": {
    "seconds": 60,
    "startAtRemaining": 300,
    "label": "Kết luận"
   },
   "help": "Thảo luận. Khi còn 5 phút, mỗi người có 1 phút trình bày kết luận. Có thể bấm 'Xin gợi ý' (cần quá nửa bàn đồng ý)."
  },
  {
   "key": "vote",
   "name": "Bỏ phiếu",
   "minutes": 5,
   "ambience": "heart",
   "scene": "Bỏ phiếu kín",
   "narrate": "vote",
   "vote": true,
   "help": "Điền phiếu kín. Kết quả chỉ mở khi mọi người đã nộp hoặc hết giờ."
  },
  {
   "key": "reveal",
   "name": "Công bố và phục bàn",
   "minutes": 0,
   "ambience": "dawn",
   "scene": "Bình minh",
   "narrate": "reveal",
   "final": true,
   "help": "Đáp án, điểm số và câu chuyện thật."
  }
 ],
 "narration": {
  "intro": [
   {
    "sfx": "thunder",
    "vfx": "lightning",
    "pause": 1.2
   },
   {
    "say": "Đà Lạt. Đêm Giáng sinh, hai mươi bốn tháng mười hai, năm một nghìn chín trăm chín mươi sáu.",
    "audio": "intro-1",
    "mood": "slow"
   },
   {
    "say": "Bảy giờ tối, năm người ngồi vào bàn ăn cùng ông Lương Bá Thịnh, chủ đồn điền trà Thịnh Phát, trong biệt thự Hoa Sứ.",
    "audio": "intro-2"
   },
   {
    "sfx": "glass",
    "say": "Giữa bữa, ông gõ ly, và nói ba điều.",
    "audio": "intro-3"
   },
   {
    "voice": "old",
    "say": "Chín giờ sáng mai, luật sư Phạm từ Sài Gòn lên. Tôi sẽ lập di chúc mới.",
    "audio": "intro-4",
    "mood": "old"
   },
   {
    "voice": "old",
    "say": "Trong nhà này, có người đã phản bội tôi. Có những chuyện từ mười năm trước. Quân, con cũng phải được biết. Sáng mai, mọi chuyện sẽ được nói ra.",
    "audio": "intro-5",
    "mood": "old"
   },
   {
    "voice": "old",
    "say": "Tư. Trước mười một giờ đêm nay, mang cái bình Chu Đậu ở tủ kính hành lang vào thư phòng.",
    "audio": "intro-6",
    "mood": "old"
   },
   {
    "say": "Bữa ăn kết thúc trong im lặng. Ông Thịnh vào thư phòng, như mọi tối.",
    "audio": "intro-7",
    "mood": "slow"
   },
   {
    "sfx": "rainUp",
    "say": "Mười giờ mười lăm, mưa trái mùa đổ xuống. Gió rít qua rặng thông.",
    "audio": "intro-8"
   },
   {
    "sfx": "thunder",
    "vfx": "lightning",
    "say": "Mười giờ năm mươi, một cây thông đổ đè đường dây.",
    "audio": "intro-9",
    "mood": "tense"
   },
   {
    "sfx": "powerDown",
    "vfx": "blackout",
    "say": "Cả biệt thự chìm vào bóng tối. Điện thoại bàn câm lặng.",
    "audio": "intro-10",
    "mood": "slow"
   },
   {
    "sfx": "shatter",
    "say": "Mười giờ năm mươi lăm, dưới nhà vang lên một tiếng đồ vỡ.",
    "audio": "intro-11",
    "mood": "tense"
   },
   {
    "pause": 1.5
   },
   {
    "sfx": "scream",
    "vfx": "flash",
    "say": "Mười một giờ ba mươi. Cô Diệp hét lên.",
    "audio": "intro-13",
    "mood": "shock"
   },
   {
    "say": "Ông Thịnh nằm sấp trên sàn thư phòng, trước chiếc két sắt mở hé.",
    "audio": "intro-14",
    "mood": "slow"
   },
   {
    "sfx": "chime1",
    "say": "Chiếc đồng hồ quả lắc trong thư phòng dừng ở mười một giờ mười lăm. Bác sĩ Hiền khám dưới ánh nến, và nói: ông chết khoảng mười lăm đến hai mươi phút trước. Người còn ấm.",
    "audio": "intro-15",
    "mood": "slow"
   },
   {
    "say": "Cây đổ chắn đèo. Công an chỉ lên được khi trời sáng. Trước bình minh, các người phải tìm ra ai đã ra tay.",
    "audio": "intro-16",
    "mood": "slow"
   },
   {
    "pause": 0.8
   },
   {
    "say": "Và kẻ đó... đang ngồi cùng các người.",
    "audio": "intro-18",
    "mood": "whisper"
   }
  ],
  "read": [
   {
    "sfx": "clockStrike",
    "say": "Mỗi người hãy tìm một góc khuất, mở kịch bản của mình ra. Đọc một mình. Không ai được nói chuyện.",
    "audio": "read-0",
    "mood": "slow"
   },
   {
    "say": "Hãy nhớ: bạn được phép nói dối. Nhưng không bao giờ được bịa nội dung một manh mối đã công khai.",
    "audio": "read-1",
    "mood": "whisper"
   }
  ],
  "intros": [
   {
    "sfx": "fireCrackle",
    "say": "Mọi người tụ lại bên lò sưởi. Ngọn nến chập chờn. Lần lượt từng người, hãy nói mình là ai, và từ tám giờ rưỡi tới mười một giờ rưỡi, mình đã ở đâu.",
    "audio": "intros-0"
   }
  ],
  "search1": [
   {
    "sfx": "thunder",
    "vfx": "lightning",
    "say": "Theo lời bác sĩ Hiền, ông Thịnh chết lúc mười một giờ mười lăm.",
    "audio": "search1-0",
    "mood": "slow"
   },
   {
    "say": "Công an sẽ tới khi trời sáng. Trước đó, các người có thể khám xét căn nhà. Ba điều đầu tiên, ai bước vào thư phòng cũng thấy.",
    "audio": "search1-1"
   },
   {
    "sfx": "paper",
    "say": "Thi thể. Chiếc đồng hồ quả lắc. Và ngọn đèn dầu trên bàn. Thẻ hiện trường đã được mở cho cả bàn.",
    "audio": "search1-2"
   },
   {
    "say": "Mỗi người được lục soát hai lần, ở thư phòng, hành lang đông, ngoài vườn, phòng khách hoặc nhà bếp.",
    "audio": "search1-3"
   }
  ],
  "talk1": [
   {
    "sfx": "clockStrike",
    "say": "Hết giờ khám xét. Hãy ngồi lại với nhau. Ai đang nói thật, ai đang che giấu điều gì?",
    "audio": "talk1-0",
    "mood": "tense"
   }
  ],
  "search2": [
   {
    "sfx": "wind",
    "say": "Gần một giờ sáng. Mọi người quyết định lật thi thể, để đặt ông lên sofa cho tử tế.",
    "audio": "search2-0",
    "mood": "slow"
   },
   {
    "sfx": "sting",
    "vfx": "flash",
    "say": "Và khi đó, dưới ngực ông Thịnh, có một thứ rơi ra.",
    "audio": "search2-1",
    "mood": "whisper"
   },
   {
    "sfx": "paper",
    "say": "Ba thẻ mới đã được mở cho cả bàn: thứ dưới ngực nạn nhân, lá thư trong túi áo, và bản nháp di chúc trong ngăn kéo.",
    "audio": "search2-2"
   },
   {
    "sfx": "doorCreak",
    "say": "Các phòng riêng trên tầng hai giờ đã mở. Mỗi người hai lượt. Không ai được lục phòng của chính mình.",
    "audio": "search2-3"
   }
  ],
  "talk2": [
   {
    "sfx": "clockStrike",
    "say": "Trời sắp sáng. Đây là lần thảo luận cuối cùng. Khi còn năm phút, mỗi người sẽ có một phút để nói ra kết luận của mình.",
    "audio": "talk2-0"
   }
  ],
  "vote": [
   {
    "sfx": "heartbeat",
    "say": "Đến lúc bỏ phiếu. Mỗi người một lá phiếu kín. Ai đã giết ông Lương Bá Thịnh?",
    "audio": "vote-0",
    "mood": "slow"
   }
  ],
  "reveal": [
   {
    "sfx": "dawn",
    "say": "Trời đã sáng. Tiếng xe công an vọng lên từ con đèo.",
    "audio": "reveal-0",
    "mood": "calm"
   }
  ]
 },
 "hints": [
  "Đồng hồ dừng vì bị chèn giấy. Ai được lợi nếu mọi người tin giờ chết là 23:15?",
  "Có ai nghe chuông 11 giờ không?"
 ],
 "ballot": {
  "culprit": {
   "label": "Ai là hung thủ?",
   "answer": "NV3"
  },
  "time": {
   "label": "Ông Thịnh chết trước hay sau lúc mất điện 22:50?",
   "options": [
    {
     "id": "before",
     "text": "Trước 22:50"
    },
    {
     "id": "after",
     "text": "Sau 22:50"
    }
   ],
   "answer": "before",
   "scoreText": "Đúng thời điểm (trước 22:50)"
  },
  "motive": {
   "label": "Động cơ của hung thủ là gì?",
   "options": [
    {
     "id": "m1986",
     "text": "Che giấu cái chết của bà Ngân năm 1986"
    },
    {
     "id": "money",
     "text": "Giành tài sản trước khi di chúc mới được lập"
    },
    {
     "id": "m1989",
     "text": "Trả thù cho cái chết của công nhân năm 1989"
    },
    {
     "id": "affair",
     "text": "Ngăn bí mật ngoại tình và tiền bạc bị lộ"
    }
   ],
   "answer": "m1986"
  }
 },
 "scoring": {
  "innocent": {
   "culprit": 3,
   "time": 1,
   "motive": 1
  },
  "missions": {
   "NV1": [
    {
     "type": "cardHidden",
     "card": "V2-06",
     "pts": 2,
     "text": "Giữ kín được giấy ủy quyền bán đất giả chữ ký"
    },
    {
     "type": "notTopVoted",
     "who": "NV1",
     "pts": 1,
     "text": "Quân không bị nhiều phiếu nhất"
    }
   ],
   "NV2": [
    {
     "type": "cardHidden",
     "card": "V2-03",
     "pts": 2,
     "text": "Giữ kín được báo cáo thám tử trong phong bì vàng"
    },
    {
     "type": "notTopVoted",
     "who": "NV2",
     "pts": 1,
     "text": "Bà Lan không bị nhiều phiếu nhất"
    }
   ],
   "NV3": [
    {
     "type": "notTopVoted",
     "who": "NV3",
     "pts": 5,
     "text": "Bác sĩ Hiền không bị nhiều phiếu nhất"
    },
    {
     "type": "majority",
     "q": "time",
     "value": "after",
     "pts": 2,
     "text": "Đa số tin ông Thịnh chết sau 22:50"
    },
    {
     "type": "cardHidden",
     "card": "V2-08",
     "pts": 1,
     "text": "Giữ kín được mảnh giấy cháy dở trong lò sưởi"
    }
   ],
   "NV4": [
    {
     "type": "notTopVoted",
     "who": "NV3",
     "pts": 3,
     "text": "Bác sĩ Hiền không bị nhiều phiếu nhất"
    },
    {
     "type": "holdsCard",
     "card": "V2-04",
     "pts": 2,
     "text": "Cuối ván đang giữ phong bì nâu"
    },
    {
     "type": "cardHidden",
     "card": "V2-10",
     "pts": 1,
     "text": "Giữ kín được ảnh ba, giấy khai sinh và chiếc áo len"
    }
   ],
   "NV5": [
    {
     "type": "cardHidden",
     "card": "V2-11",
     "pts": 2,
     "text": "Giữ kín được biên nhận bán bình"
    },
    {
     "type": "notTopVoted",
     "who": "NV1",
     "pts": 1,
     "text": "Cậu Quân không bị nhiều phiếu nhất"
    }
   ]
  }
 },
 "solution": {
  "summary": "Hung thủ là bác sĩ Đỗ Văn Hiền. Ông đánh chết ông Thịnh lúc khoảng 22:40, không phải 23:15, rồi chỉnh đồng hồ quả lắc để tạo giờ chết giả vào lúc mình đang ngồi cạnh bà Lan, nhằm chôn vùi chuyện ông say rượu tiêm nhầm thuốc làm chết bà Ngân năm 1986.",
  "chain": [
   [
    "Giờ 23:15 là giả",
    "Quả lắc bị chèn giấy, đồng hồ không đổ (V1-02). Đồng hồ chạy đúng và đánh chuông mỗi giờ (V1-13), nhưng lúc 23:00 cả nhà ngồi ở phòng khách mà không ai nghe chuông. Vậy đồng hồ đã dừng trước 23:00."
   ],
   [
    "Ai được lợi từ giờ giả",
    "Chỉ Lan và Hiền có chứng cớ ngoại phạm chắc chắn lúc 23:15. Hiền còn nói to giờ hai lần và là người tuyên bố giờ chết khớp với đồng hồ."
   ],
   [
    "Giờ chết thật 22:37 đến 22:50",
    "22:37 ông Thịnh còn nói (lời Diệp). Khoảng 22:40 có người đứng sau lưng ông (lời Quân). Đèn dầu chưa thắp (V1-03), 22:55 khe cửa tối và không ai trả lời (lời Tư). Cốc trà còn ba phần tư (V1-04) nên ông không ngủ vì thuốc."
   ],
   [
    "Loại trừ",
    "Diệp và Tư ở cùng nhau trong bếp 22:38 đến 22:47. Quân ở ngoài vườn, cửa sổ cài trong (V1-10), và Quân thuận tay trái (V2-05) trong khi vết thương do người thuận tay phải (V1-01). Giọng đàn ông, áo sáng màu: loại Lan. Còn lại Hiền."
   ],
   [
    "Xác nhận Hiền",
    "Cúc áo len kem trong tay nạn nhân (T-01) khớp chiếc áo len cỡ lớn thiếu cúc trong vali của Diệp (V2-10). Đó không phải áo của Diệp: áo của cô là chiếc cỡ nhỏ còn đủ cúc, và cô có chú Tư làm chứng lúc án mạng. Hiền giấu áo tạm trong tủ khăn tầng 2 (V2-09, sợi len ở bản lề); 23:10 Diệp đi lấy nến thì thấy, đoán ra hung thủ và lặng lẽ giấu đi, vì hận ông Thịnh và muốn giữ chiếc áo để ép Hiền khai chuyện 1989. Chữ D trên áo và trong sổ tay (V2-01) là \"Doctor\". Người mặc len kem rồi thay sang gi-lê xám trước 22:58 là Hiền (lời Quân, Lan, Tư). Vết máu trên cầu thang phụ (V1-09) và tiếng bước chân 22:25, 22:50 trước phòng Lan (V2-12)."
   ],
   [
    "Động cơ",
    "Tro phong bì xanh về chuyện bà Ngân 1986 trong lò sưởi phòng Hiền (V2-08). Ông Thịnh sắp chết vì ung thư và định nói hết vào 10:00 sáng mai (T-02, V1-06)."
   ]
  ],
  "epilogue": [
   {
    "who": "NV5",
    "say": "Chú Tư. Ba mươi hai năm trung thành, một lần trộm. Chú bán chiếc bình Chu Đậu để cứu đứa cháu bị bệnh tim, rồi đập vỡ chiếc bình giả lúc mười giờ năm mươi lăm. Nhưng trong bản di chúc mới, ông Thịnh để lại năm cây vàng, cho thằng Bin chữa bệnh. Ông chủ đã biết. Và đã tha thứ.",
    "audio": "epi-0",
    "mood": "calm"
   },
   {
    "who": "NV2",
    "say": "Bà Lan. Người tình ở Sài Gòn, bốn mươi cây vàng, và một gói thuốc ngủ trong cốc trà gừng. Bà chỉ muốn chồng ngủ say để lấy lại phong bì vàng. Nhưng khi bà gạt đi, anh Thịnh chắc ngủ rồi, đừng làm phiền, bà đã vô tình giữ cánh cửa thư phòng đóng lại cho kẻ giết người.",
    "audio": "epi-1",
    "mood": "calm"
   },
   {
    "who": "NV1",
    "say": "Quân. Nợ cờ bạc, một chữ ký giả, và một cuộc hẹn dưới mưa ở cổng sau. Trên đường về, anh đã đứng dưới cửa sổ thư phòng, và nhìn thấy kẻ giết cha mình qua khe rèm. Anh đã không gõ cửa sổ.",
    "audio": "epi-2",
    "mood": "calm"
   },
   {
    "who": "NV4",
    "say": "Cô Diệp. Tên thật là Nguyễn Ngọc Diệp, con gái người công nhân chết năm 1989. Cô vào nhà kẻ thù để tìm một tờ giấy. Nhưng ông Thịnh biết cô là ai từ lâu. Bản di chúc mới để lại cho cô một phần ba tài sản. Để chuộc lỗi. Và đêm ấy, cô đã giữ chiếc áo của kẻ giết người dưới đáy vali, vì người chết là kẻ cô hận nhất.",
    "audio": "epi-3",
    "mood": "calm"
   },
   {
    "who": "NV3",
    "say": "Và bác sĩ Hiền. Năm 1986, say rượu, ông tiêm nhầm liều gấp mười, và bà Ngân không qua khỏi. Mười năm sau, khi người bạn sắp chết vì ung thư muốn nói ra sự thật, ông nhặt chiếc chặn giấy hình con nghê. Rồi ông vặn kim đồng hồ tới mười một giờ mười lăm, ngồi xuống bên bà Lan, và nói to giờ. Người khám nghiệm tử thi, và đưa ra giờ chết, chính là kẻ giết người.",
    "audio": "epi-4",
    "mood": "slow"
   }
  ],
  "debrief": [
   "Đâu là manh mối bạn đã bỏ qua?",
   "Lời khai nào bạn giấu mà nếu nói ra sớm sẽ phá án nhanh hơn? (Thường là Quân và Diệp: bí mật của họ giữ lại hai mảnh then chốt.)"
  ]
 },
 "variantOf": {
  "HSVIP1": "VIP",
  "HSVIP2": "VIP",
  "HSVIP3": "VIP",
  "HSVIP4": "VIP"
 },
 "variants": {
  "VIP": {
   "title": "Đêm cuối ở biệt thự Hoa Sứ · Hồ sơ mở lại",
   "narration": {
    "intro": [
     {
      "sfx": "clockStrike",
      "say": "Có người trong các người đã từng ngồi bên lò sưởi này. Đã từng nghe chiếc đồng hồ dừng ở mười một giờ mười lăm.",
      "audio": "vip-intro-a",
      "mood": "whisper"
     },
     {
      "say": "Các người tưởng mình đã biết chuyện gì xảy ra đêm ấy. Hồ sơ này được mở lại. Đừng tin vào trí nhớ của mình.",
      "audio": "vip-intro-b",
      "mood": "slow"
     },
     {
      "pause": 1.0
     },
     {
      "sfx": "thunder",
      "vfx": "lightning",
      "pause": 1.2
     },
     {
      "say": "Đà Lạt. Đêm Giáng sinh, hai mươi bốn tháng mười hai, năm một nghìn chín trăm chín mươi sáu.",
      "audio": "intro-1",
      "mood": "slow"
     },
     {
      "say": "Bảy giờ tối, năm người ngồi vào bàn ăn cùng ông Lương Bá Thịnh, chủ đồn điền trà Thịnh Phát, trong biệt thự Hoa Sứ.",
      "audio": "intro-2"
     },
     {
      "sfx": "glass",
      "say": "Giữa bữa, ông gõ ly, và nói ba điều.",
      "audio": "intro-3"
     },
     {
      "voice": "old",
      "say": "Chín giờ sáng mai, luật sư Phạm từ Sài Gòn lên. Tôi sẽ lập di chúc mới.",
      "audio": "intro-4",
      "mood": "old"
     },
     {
      "voice": "old",
      "say": "Trong nhà này, có người đã phản bội tôi. Có những chuyện từ mười năm trước. Quân, con cũng phải được biết. Sáng mai, mọi chuyện sẽ được nói ra.",
      "audio": "intro-5",
      "mood": "old"
     },
     {
      "voice": "old",
      "say": "Tư. Trước mười một giờ đêm nay, mang cái bình Chu Đậu ở tủ kính hành lang vào thư phòng.",
      "audio": "intro-6",
      "mood": "old"
     },
     {
      "say": "Bữa ăn kết thúc trong im lặng. Ông Thịnh vào thư phòng, như mọi tối.",
      "audio": "intro-7",
      "mood": "slow"
     },
     {
      "sfx": "rainUp",
      "say": "Mười giờ mười lăm, mưa trái mùa đổ xuống. Gió rít qua rặng thông.",
      "audio": "intro-8"
     },
     {
      "sfx": "thunder",
      "vfx": "lightning",
      "say": "Mười giờ năm mươi, một cây thông đổ đè đường dây.",
      "audio": "intro-9",
      "mood": "tense"
     },
     {
      "sfx": "powerDown",
      "vfx": "blackout",
      "say": "Cả biệt thự chìm vào bóng tối. Điện thoại bàn câm lặng.",
      "audio": "intro-10",
      "mood": "slow"
     },
     {
      "sfx": "shatter",
      "say": "Mười giờ năm mươi lăm, dưới nhà vang lên một tiếng đồ vỡ.",
      "audio": "intro-11",
      "mood": "tense"
     },
     {
      "pause": 1.5
     },
     {
      "sfx": "scream",
      "vfx": "flash",
      "say": "Mười một giờ hai mươi lăm. Tiếng chú Tư thất thanh vọng lên từ nhà kho sau bếp.",
      "audio": "VIP-intro-13",
      "mood": "shock"
     },
     {
      "say": "Ông Thịnh nằm gục trên nền gạch nhà kho, cạnh kệ rượu.",
      "audio": "VIP-intro-14",
      "mood": "slow"
     },
     {
      "say": "Bác sĩ Hiền khám dưới ánh nến, rồi nói: đột quỵ. Rượu với thuốc ngủ, ở tuổi ông, không qua khỏi.",
      "audio": "VIP-intro-15",
      "mood": "slow"
     },
     {
      "say": "Cây đổ chắn đèo. Công an chỉ lên được khi trời sáng. Trước bình minh, các người phải tìm ra ai đã ra tay.",
      "audio": "intro-16",
      "mood": "slow"
     },
     {
      "pause": 0.8
     },
     {
      "say": "Và kẻ đó... đang ngồi cùng các người.",
      "audio": "intro-18",
      "mood": "whisper"
     }
    ],
    "read": [
     {
      "sfx": "clockStrike",
      "say": "Mỗi người hãy tìm một góc khuất, mở kịch bản của mình ra. Đọc một mình. Không ai được nói chuyện.",
      "audio": "read-0",
      "mood": "slow"
     },
     {
      "say": "Hãy nhớ: bạn được phép nói dối. Nhưng không bao giờ được bịa nội dung một manh mối đã công khai.",
      "audio": "read-1",
      "mood": "whisper"
     }
    ],
    "intros": [
     {
      "sfx": "fireCrackle",
      "say": "Mọi người tụ lại bên lò sưởi. Ngọn nến chập chờn. Lần lượt từng người, hãy nói mình là ai, và từ tám giờ rưỡi tới mười một giờ rưỡi, mình đã ở đâu.",
      "audio": "intros-0"
     }
    ],
    "search1": [
     {
      "sfx": "thunder",
      "vfx": "lightning",
      "say": "Bác sĩ Hiền nói ông Thịnh chết vì đột quỵ. Có ai tin không?",
      "audio": "VIP-search1-0",
      "mood": "slow"
     },
     {
      "say": "Công an sẽ tới khi trời sáng. Trước đó, các người có thể khám xét căn nhà. Ba điều đầu tiên, ai bước vào nhà kho cũng thấy.",
      "audio": "VIP-search1-1"
     },
     {
      "sfx": "paper",
      "say": "Thi thể. Kệ rượu. Và chiếc chén lăn dưới gầm kệ. Thẻ hiện trường đã được mở cho cả bàn.",
      "audio": "VIP-search1-2"
     },
     {
      "say": "Mỗi người được lục soát hai lần, ở nhà kho, thư phòng, hành lang đông, ngoài vườn, phòng khách hoặc nhà bếp.",
      "audio": "VIP-search1-3"
     }
    ],
    "talk1": [
     {
      "sfx": "clockStrike",
      "say": "Hết giờ khám xét. Hãy ngồi lại với nhau. Ai đang nói thật, ai đang che giấu điều gì?",
      "audio": "talk1-0",
      "mood": "tense"
     }
    ],
    "search2": [
     {
      "sfx": "wind",
      "say": "Gần một giờ sáng. Mọi người quyết định đưa thi thể ông Thịnh lên sofa cho tử tế.",
      "audio": "VIP-search2-0",
      "mood": "slow"
     },
     {
      "sfx": "sting",
      "vfx": "flash",
      "say": "Và khi đó, từ túi áo ông, có một thứ rơi ra.",
      "audio": "VIP-search2-1",
      "mood": "whisper"
     },
     {
      "sfx": "paper",
      "say": "Ba thẻ mới đã được mở cho cả bàn: thứ rơi ra từ túi áo, lá thư bệnh viện, và bản nháp di chúc trong ngăn kéo thư phòng.",
      "audio": "VIP-search2-2"
     },
     {
      "sfx": "doorCreak",
      "say": "Các phòng riêng trên tầng hai giờ đã mở. Mỗi người hai lượt. Không ai được lục phòng của chính mình.",
      "audio": "search2-3"
     }
    ],
    "talk2": [
     {
      "sfx": "clockStrike",
      "say": "Trời sắp sáng. Đây là lần thảo luận cuối cùng. Khi còn năm phút, mỗi người sẽ có một phút để nói ra kết luận của mình.",
      "audio": "talk2-0"
     }
    ],
    "vote": [
     {
      "sfx": "heartbeat",
      "say": "Đến lúc bỏ phiếu. Mỗi người một lá phiếu kín. Ai đã giết ông Lương Bá Thịnh?",
      "audio": "vote-0",
      "mood": "slow"
     }
    ],
    "reveal": [
     {
      "sfx": "dawn",
      "say": "Trời đã sáng. Tiếng xe công an vọng lên từ con đèo.",
      "audio": "reveal-0",
      "mood": "calm"
     }
    ]
   },
   "intro": [
    "Đà Lạt, đêm Giáng sinh 24/12/1996. Ông Lương Bá Thịnh, 64 tuổi, chủ đồn điền trà Thịnh Phát, được tìm thấy đã chết trong nhà kho sau bếp lúc 23:25. Công an chỉ lên được khi trời sáng. Năm người trong biệt thự phải tìm ra sự thật trước bình minh.",
    "Bữa tối. 19:00, năm người ngồi vào bàn cùng ông Thịnh ở biệt thự Hoa Sứ. Giữa bữa, ông gõ ly và nói ba điều:",
    "\"9 giờ sáng mai luật sư Phạm từ Sài Gòn lên. Tôi sẽ lập di chúc mới.\"",
    "\"Trong nhà này có người đã phản bội tôi. Có những chuyện từ mười năm trước, Quân, con cũng phải được biết. Sáng mai mọi chuyện sẽ được nói ra.\"",
    "\"Tư, trước 11 giờ đêm nay mang cái bình Chu Đậu ở tủ kính hành lang vào thư phòng, mai luật sư xem để định giá.\"",
    "Bữa ăn kết thúc trong im lặng lúc 20:30. Ông Thịnh vào thư phòng như mọi tối.",
    "Cơn bão. 22:15 mưa trái mùa đổ xuống, gió rất lớn. 22:50 một cây thông đổ đè đường dây, cả biệt thự mất điện, điện thoại bàn cũng mất tín hiệu. 22:55 có tiếng đồ vỡ lớn ở hành lang đông. 23:25 chú Tư kêu thất thanh từ nhà kho sau bếp: ông Thịnh nằm gục trên nền gạch, cạnh kệ rượu.",
    "Lời bác sĩ Hiền. Bác sĩ Hiền khám thi thể dưới ánh nến và kết luận: ông Thịnh lên cơn đột quỵ, \"rượu với thuốc ngủ, ở tuổi anh ấy thì không qua khỏi\", chết chừng nửa tiếng đến một tiếng trước.",
    "### Những điều ai cũng biết",
    "Sơ đồ biệt thự. Tầng 1: phòng khách (có lò sưởi, cầu thang chính lên tầng 2), phòng ăn, bếp (cửa sau ra vườn; phía sau bếp là phòng chú Tư và nhà kho, cửa nhà kho mở thẳng ra bếp), thư phòng ở cánh đông, phòng cô Diệp ở cánh tây. Hành lang đông nối phòng khách với thư phòng, có tủ kính bày đồ cổ và chân cầu thang phụ lên tầng 2. Tầng 2: phòng vợ chồng ông Thịnh, phòng Quân, phòng dành cho khách (bác sĩ Hiền ngủ lại đêm nay). Nhà xe có máy phát điện nằm ở cuối vườn.",
    "Chén rượu của ông Thịnh. Ba mươi năm nay, đêm nào khoảng 22:30 ông Thịnh cũng tự xuống nhà kho, uống một chén rượu sâm từ chiếc bình sứ nhỏ chú Tư rót sẵn từ chum lúc chiều, ngồi hút hết một tẩu thuốc rồi mới đi ngủ. Ông không cho ai uống chung, không cho ai làm phiền lúc ấy. Cả nhà ai cũng biết.",
    "Trang phục bữa tối. Đà Lạt tháng Chạp lạnh buốt, ông Thịnh mặc sơ mi trắng, gi-lê đen. Còn ai mặc gì, ai đi đâu lúc nào, mỗi người tự nhớ trong kịch bản của mình.",
    "Đường sá. Cây đổ chắn đèo, không ai ra vào được biệt thự trong đêm."
   ],
   "hints": [
    "Bác sĩ Hiền nói đột quỵ. Đột quỵ có làm con ngươi co lại và sùi bọt mép không?",
    "Chiếc chén và chiếc bình trên kệ có cùng một mùi không?"
   ],
   "locations": {
    "r1": [
     "Nhà kho",
     "Thư phòng",
     "Hành lang đông",
     "Vườn",
     "Phòng khách",
     "Bếp"
    ],
    "r2": [
     "Thư phòng",
     "Phòng Quân",
     "Phòng Lan",
     "Phòng Hiền",
     "Phòng Diệp",
     "Phòng Tư"
    ]
   },
   "mapDetailCard": "V2-08",
   "imgOwn": [
    "V1-01",
    "V1-02",
    "V1-03",
    "V1-04",
    "V1-13",
    "V1-16",
    "V1-17",
    "V1-18",
    "V1-19",
    "T-01",
    "V2-02",
    "V2-03",
    "V2-04",
    "V2-05",
    "V2-08",
    "V2-10",
    "V2-11",
    "V2-14"
   ],
   "characters": [
    {
     "id": "NV1",
     "name": "Lương Minh Quân",
     "short": "Quân",
     "age": 35,
     "gender": "nam",
     "role": "Con trai duy nhất của ông Thịnh",
     "look": "Áo khoác dạ nâu",
     "room": "Phòng Quân",
     "color": "#b9894f",
     "story": [
      "Tôi là Lương Minh Quân, ba mươi lăm tuổi, đứa con trai duy nhất của Lương Bá Thịnh. Người ta nhìn vào thì thấy một cậu ấm sắp thừa kế cả một đồn điền trà. Không ai thấy một thằng con lớn lên dưới cái bóng của người cha không bao giờ hài lòng, kể cả với bàn tay trái tôi dùng để cầm đũa. Ông từng trói tay trái tôi vào lưng ghế suốt một mùa hè để bắt tôi viết tay phải. Tôi vẫn thuận tay trái. Có lẽ đó là lần duy nhất tôi thắng ông.",
      "Mẹ tôi, bà Ngân, mất tháng 3 năm 1986, năm tôi hai mươi lăm tuổi. Giấy chứng tử ghi nhồi máu cơ tim, do chú Hiền ký. Chú Hiền là bạn thân của cha, cũng là người lớn duy nhất trong nhà này từng ngồi nghe tôi nói. Mẹ mất chưa đầy hai năm, cha cưới bà Lan, một ca sĩ phòng trà chỉ hơn tôi bảy tuổi. Tôi chưa bao giờ gọi bà ta là mẹ, và tôi tin bà ta cưới cha vì tiền. Chú Tư, người quản gia, là người đã nuôi tôi từ lúc còn đỏ hỏn. Còn cô thư ký Diệp mới vào làm tám tháng thì kín như bưng. Tôi từng buông vài câu đùa với cô, cô nhìn tôi như nhìn người lạ.",
      "Tôi biết người ta nói gì về mình: học kinh tế bỏ dở, làm ăn ở Sài Gòn thua lỗ, rồi sa vào bài bạc. Họ nói đúng. Có điều họ không biết tôi đã lún sâu tới đâu. Tôi nợ Hai Sẹo, chủ sòng ở Sài Gòn, sáu mươi cây vàng. Người của Hai Sẹo không đòi nợ bằng giấy tờ. Tháng trước, đường cùng, tôi làm cái việc mà đến giờ nghĩ lại vẫn còn run tay: tôi giả chữ ký của cha trên giấy ủy quyền bán hai mươi héc-ta đất trà ở Cầu Đất. Người mua đã đặt cọc ba mươi cây, tôi đem trả bớt nợ. Ngày 26 họ lên xem đất. Nếu cha biết trước ngày đó, ông sẽ không la mắng đâu. Ông sẽ gọi công an, và tôi sẽ đi tù vì tội giả mạo giấy tờ. Vì vậy chuyện này tôi phải giấu bằng mọi giá. Nói ra bây giờ, khi cha vừa chết, thì tôi chẳng khác gì tự đeo bảng \"tôi có động cơ giết người\" lên cổ.",
      "Bữa tối nay cha gõ ly và tuyên bố mai lập di chúc mới. Ông nói trong nhà có kẻ phản bội, có những chuyện từ mười năm trước mà \"Quân, con cũng phải được biết\". Tôi ngồi chết lặng. Tôi chắc chắn ông đã biết chuyện đất, còn \"chuyện mười năm trước\" thì tôi không hiểu ông ám chỉ điều gì.",
      "Ăn xong, khoảng 20:30, tôi ngồi đánh cờ tướng với chú Hiền ở phòng khách. Chú đi cờ lơ đễnh, thua tôi liền hai ván, rồi 21:30 bảo mệt lên phòng. 21:45 tôi lấy hết can đảm vào thư phòng xin cha ba mươi cây vàng để khất nợ. Cha đập bàn, hét to tới mức chắc cả nhà đều nghe: \"Mày sẽ không có một xu!\" Lúc ông quay lưng, tôi nhét cây bút máy Parker vàng của ông vào túi làm tin với người của Hai Sẹo. 21:55 tôi đóng sầm cửa đi ra. Lúc chuông điểm 10 giờ, tôi thấy bà Lan bưng một cốc nước nóng đi về phía thư phòng, 22:10 bà quay ra, đi thẳng lên lầu.",
      "22:20 tôi lẻn qua bếp định ra cửa sau. Bếp vắng. Cửa nhà kho khép hờ, tôi biết trên kệ có bình rượu sâm cha uống mỗi tối. Tay tôi run quá, tôi vào kho, cầm bình lên, mở nút ngửi, định làm một ngụm cho đỡ run. Rồi tôi nghĩ đến chuyện cha mà biết thì sao, lại đặt xuống. Tôi đứng đó hút vội nửa điếu Jet, gạt tàn lên kệ, rồi ra cửa sau, cánh cửa kẹt kêu một tiếng. Từ 22:25 đến 22:35 tôi đứng dưới mưa ở cổng sau với tay chân của Hai Sẹo, đưa hắn cây bút, van xin khất nợ đến Tết. Hắn cười khẩy, nổ xe máy bỏ đi.",
      "Trên đường về, khoảng 22:38, tôi đi ngang cửa sổ thư phòng. Đèn trong phòng còn sáng nhưng không có ai, ghế bành trống trơn. Tôi đoán cha đã xuống kho uống rượu như mọi tối. Khoảng 22:42, tới gần cửa sau, ngang cái lỗ thông gió của nhà kho, tôi nghe bên trong có tiếng gì đổ, rồi tiếng nôn khan, tiếng rên ư ử. Một mùi hắc xộc ra, mùi tôi nhớ từ hồi bé theo cha ra đồi trà mùa phun thuốc. Tôi đứng sững dưới mưa. Tôi nghĩ: ông già say rồi, nôn ra đấy, kệ ông. Tôi ghét ông đến mức đã nghĩ như vậy. Tôi không gõ cửa.",
      "22:45 tôi vào bếp bằng cửa sau, ướt sũng, giày bê bết bùn. Chú Tư và cô Diệp đang ngồi bên bếp lò. Cô Diệp mặt trắng bệch, cứ nhìn về phía cửa nhà kho. Tôi xin chú Tư đừng nói với ai là tôi ra ngoài, chú gật đầu như mọi lần. 22:47 tôi lên phòng bằng cầu thang chính, thay quần áo, nhét đôi giày dưới gầm giường. 22:50 điện tắt phụt. 22:55 dưới nhà có tiếng đồ vỡ rất lớn.",
      "Tôi xuống phòng khách lúc 23:00. Chú Hiền, bà Lan, chú Tư, cô Diệp đều ở đó. Chú Tư nói lỡ tay làm vỡ bình trước cửa thư phòng, gõ cửa không thấy ông chủ thưa. Bà Lan vội nói: \"Anh Thịnh chắc ngủ rồi, đừng làm phiền.\" Tôi biết thư phòng không có ai, nhưng tôi im lặng. 23:05 bà Lan nhờ tôi ra nhà xe nổ máy phát điện. Tôi ở đó một mình đến 23:25, máy hết dầu, không nổ. Đang đi về qua vườn thì nghe tiếng chú Tư hét từ nhà kho. Tôi là người chạy tới đầu tiên. Chú Tư quỳ cạnh cha, hai bàn tay ướt nhẹp, người nồng mùi rượu sâm. Cha nằm đó, mắt mở trừng, miệng sùi bọt. Cái mùi hắc ấy vẫn còn trong kho.",
      "Chú Hiền khám rồi bảo cha đột quỵ. Tôi muốn tin như vậy. Vì nếu không phải đột quỵ, thì lúc 22:42 tôi đã đứng cách cha một bức tường, nghe ông chết, và bỏ đi. Còn nữa: trên kệ có tàn thuốc Jet của tôi, trên bình rượu có dấu tay tôi. Tôi không giết cha. Đêm nay tôi phải biết ai đã làm, mà không để ai biết tôi đã vào kho, đã ra cổng sau, và tờ giấy ủy quyền giả trong phòng tôi."
     ],
     "missionsText": [
      "Bỏ phiếu trúng người thật sự đã giết ba tôi (+3 điểm).",
      "Giấu chuyện tôi giả chữ ký ba để bán 20 ha đất ở Cầu Đất. Tờ giấy ủy quyền đó cùng mảnh giấy nợ \"Hai Sẹo: 60 cây\" đang nằm trong phòng tôi, ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +2 điểm.",
      "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."
     ]
    },
    {
     "id": "NV2",
     "name": "Hà Thu Lan",
     "short": "Bà Lan",
     "age": 42,
     "gender": "nữ",
     "role": "Vợ kế, cưới năm 1988",
     "look": "Áo dài nhung đỏ đô",
     "room": "Phòng Lan",
     "color": "#a8323e",
     "story": [
      "Tôi là Hà Thu Lan, bốn mươi hai tuổi. Người ta gọi tôi là bà Thịnh, vợ kế của ông chủ đồn điền Thịnh Phát. Mười năm trước tôi còn đứng hát ở một phòng trà ở Sài Gòn, dưới ánh đèn vàng và những tràng vỗ tay. Năm 1988 tôi cưới anh Thịnh. Ai cũng bảo tôi đổi giọng hát lấy vàng. Có lẽ họ đúng một nửa. Nửa còn lại là tôi đã từng nghĩ mình được yêu. Chúng tôi không có con. Mấy năm nay, căn biệt thự này lạnh hơn cả sương Đà Lạt. Anh Thịnh nghiêm khắc, đa nghi, nhìn tôi như nhìn một món đồ trang trí đã cũ.",
      "Trong nhà này không ai đứng về phía tôi. Quân, con chồng tôi, không thèm giấu vẻ khinh bỉ. Chú Tư quản gia trung thành với Quân hơn với tôi. Còn cô thư ký Diệp trẻ trung, kín đáo, được anh Thịnh đối xử dịu dàng đến lạ. Tôi không ngây thơ đến mức không hiểu điều đó có thể có nghĩa là gì. Người duy nhất còn lịch sự với tôi là bác sĩ Hiền. Ông khám cho tôi, kê cho tôi thuốc an thần Diazepam 5 mg, mỗi tối một viên, vì đã nhiều năm tôi không ngủ được nếu không có nó.",
      "Tôi cũng có một điều để không ngủ được. Ba năm nay tôi có anh Khoa, một nhạc công ở Sài Gòn, người duy nhất còn nhìn tôi như một người đàn bà. Tôi đã rút dần khoảng bốn mươi cây vàng từ tiền của chồng để Khoa mở một phòng trà, cái phòng trà chúng tôi hứa sẽ cùng nhau đứng hát. Tháng trước tôi biết anh Thịnh thuê thám tử. Bản báo cáo nằm trong một phong bì vàng trong két sắt thư phòng. Tôi biết mã két là 1986, năm bà Ngân mất, vì từng đứng sau cửa nhìn anh mở. Nghĩ mà xem: ông ta dùng năm người vợ cũ chết làm mã két, còn tôi sống bên cạnh mười năm chẳng được nhớ đến. Nếu phong bì ấy đến tay luật sư, tôi sẽ ra đi tay trắng với cái danh đàn bà ngoại tình, lừa tiền chồng. Khoa cũng sẽ bị lôi vào. Còn nếu bây giờ người ta biết chuyện này, người vợ có tình nhân, sắp bị gạch tên khỏi di chúc, sẽ là người đầu tiên họ nhìn vào.",
      "Trong bữa tối, khi anh Thịnh nói \"trong nhà này có người đã phản bội tôi\", tôi biết đó là nói mình. Mai luật sư đến lúc 9 giờ. Tôi chỉ còn đêm nay.",
      "20:30 tôi về phòng, viết dở một bức thư cho Khoa. 21:50 tôi xuống bếp tự pha một cốc trà gừng mật ong. Chú Tư đòi pha giúp, tôi gạt đi, quay lưng lại đổ gói bột hai viên thuốc ngủ đã nghiền sẵn vào cốc. 22:00 đi ngang phòng khách, tôi vo gói giấy ném vào sọt rác cạnh lò sưởi. Trong thư phòng, anh Thịnh nhấp vài ngụm rồi đặt cốc xuống, nhìn tôi: \"Ngày mai em sẽ biết anh biết những gì. Giờ thì để anh yên, lát anh còn xuống kho.\" 22:10 tôi ra về.",
      "Kế hoạch của tôi đơn giản: đêm nào 22:30 anh Thịnh cũng xuống kho uống rượu, ít nhất nửa tiếng. Thư phòng sẽ trống. Tôi biết mã két. 22:32 tôi rón rén đi cầu thang phụ xuống. Thư phòng còn sáng đèn, không có ai. Tôi xoay 1986, cánh két mở. Ba phong bì: xanh, vàng, nâu. Tôi vừa rút được phong bì vàng nhét vào vạt áo dài thì nghe tiếng chân ngoài hành lang. Tôi đóng két, nấp sau tấm rèm dày cạnh cửa sổ.",
      "Người bước vào là cô Diệp. Cô ta đi thẳng tới két, quỳ xuống, xoay mã: 1980, 1981, 1982... tay run như cầy sấy. Tôi nín thở sau rèm. Đến lượt thứ sáu thì cô ta khựng lại, quay về phía tấm rèm, rồi vội vã bỏ đi, lúc ấy khoảng 22:37. Con bé thư ký ngoan hiền đó muốn gì trong két của chồng tôi? 22:38 tôi lên lại bằng cầu thang phụ, giấu phong bì vàng vào đáy hộp phấn trong phòng. Tôi định đợi khuya sẽ đốt.",
      "22:50 điện vụt tắt. 22:55 dưới nhà có tiếng đồ vỡ. 22:58 tôi cầm nến xuống phòng khách. Bác sĩ Hiền đã ngồi đó với cây đèn pin. Chú Tư bước vào, từ phía hành lang đông, nói lỡ tay làm vỡ cái bình trước cửa thư phòng, gõ cửa không thấy ông chủ trả lời. Tôi biết rõ thư phòng không có ai. Nhưng nếu tôi nói vậy, người ta sẽ hỏi sao tôi biết. Nên tôi nói: \"Anh Thịnh chắc ngủ rồi, đừng làm phiền anh ấy.\" 23:00 Quân và cô Diệp xuống. 23:05 tôi nhờ Quân ra nhà xe nổ máy phát. Chú Tư cũng nói đi tìm đèn bão trong kho. Từ 23:05 tôi ngồi cạnh bác sĩ Hiền bên lò sưởi.",
      "23:25 tiếng chú Tư hét lên từ nhà kho. Khi tôi chạy tới, anh Thịnh nằm đó. Bác sĩ Hiền khám rồi nói: đột quỵ, rượu với thuốc ngủ. Ông nhìn thẳng vào tôi khi nói hai chữ thuốc ngủ. Cả nhà quay sang nhìn tôi. Cái cốc trà gừng của tôi vẫn nằm trên bàn thư phòng.",
      "Tôi đã bỏ thuốc vào cốc trà của chồng, đã lấy trộm phong bì vàng, đã nói dối rằng anh ấy đang ngủ trong thư phòng. Nhưng tôi thề có trời, tôi không giết anh ấy. Hai viên thuốc ngủ không làm ai sùi bọt mép. Đêm nay tôi phải chứng minh điều đó, mà không để phong bì vàng dưới đáy hộp phấn bị lôi ra trước mặt mọi người."
     ],
     "missionsText": [
      "Bỏ phiếu trúng người thật sự đã giết chồng tôi (+3 điểm).",
      "Giấu chuyện tôi qua lại với anh Khoa. Phong bì vàng (báo cáo thám tử) tôi đã lấy khỏi két và giấu trong phòng mình, ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +2 điểm.",
      "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."
     ]
    },
    {
     "id": "NV3",
     "name": "Đỗ Văn Hiền",
     "short": "Bác sĩ Hiền",
     "age": 61,
     "gender": "nam",
     "role": "Bạn thân, bác sĩ riêng của gia đình 25 năm",
     "look": "Sơ mi kẻ, khoác áo len cardigan",
     "room": "Phòng Hiền",
     "color": "#cfc3a3",
     "story": [
      "Tôi là Đỗ Văn Hiền, sáu mươi mốt tuổi, bác sĩ. Cả vùng Đà Lạt này gọi tôi là \"ông bác sĩ hiền\", vừa theo tên, vừa theo tính. Hai mươi lăm năm tôi là bác sĩ riêng của nhà họ Lương. Tôi và Thịnh là bạn học từ thời còn đi chân đất. Vợ tôi mất đã lâu, tôi không có con, nên thằng Quân với tôi chẳng khác gì con ruột. Chính vì thế mà cái tội của tôi với nó mới nặng đến vậy.",
      "Tháng 3 năm 1986, bà Ngân, mẹ thằng Quân, lên cơn hen nặng giữa đêm. Tối hôm đó tôi đã uống rượu. Tôi vẫn đến, vẫn tiêm, và tôi tiêm nhầm liều gấp mười. Chị ấy đi trước khi trời sáng. Tôi ký giấy chứng tử ghi nhồi máu cơ tim bằng chính bàn tay đã cầm ống tiêm. Thịnh biết hết. Anh ta không tố cáo tôi. Anh ta làm điều còn tệ hơn: giữ lấy nó. Mười năm nay, hễ Thịnh cần một chữ ký bác sĩ là tôi phải ký. Năm 1989, một công nhân phun thuốc tên Nguyễn Văn Bảy chết vì ngộ độc thuốc trừ sâu ở đồn điền, và tôi đã ký tờ giấy ghi \"sốt rét\". Toàn bộ chuyện năm 1986 Thịnh cất trong một phong bì màu xanh, khóa trong két sắt thư phòng. Tôi sống mười năm như một con chó bị xích, và cái xích ấy nằm trong két.",
      "Việc tôi giấu không phải chỉ vì sợ đi tù. Nếu sự thật lộ ra, ba mươi năm làm nghề của tôi, từng ca đỡ đẻ, từng đêm thức trắng bên giường bệnh, sẽ chỉ còn lại một dòng: kẻ say rượu giết người rồi làm giấy tờ giả. Và thằng Quân, đứa duy nhất còn gọi tôi bằng hai tiếng \"chú Hiền\" bằng cả tấm lòng, sẽ biết người nó tin nhất đã giết mẹ nó. Điều đó tôi không chịu nổi.",
      "Năm 1989 ấy, chính tôi đứng bên chõng tre của Nguyễn Văn Bảy. Anh ta và sáu người cùng tổ phun thuốc trừ sâu Wofatox xong thì nôn thốc nôn tháo, mồ hôi vã ra như tắm, con ngươi co nhỏ như đầu kim, sùi bọt mép, co giật. Tôi biết đó là ngộ độc. Thịnh bảo tôi ghi \"sốt rét\". Tôi đã ghi. Cái hình ảnh ấy tôi không bao giờ quên được.",
      "Trong bữa tối nay, Thịnh nói về \"những chuyện từ mười năm trước\" mà Quân phải được biết, rồi ghé tai tôi: \"Mười giờ mười lăm qua thư phòng.\" Từ 20:30 đến 21:30 tôi ngồi đánh cờ với Quân, thua nó hai ván vì không nhìn nổi bàn cờ. 21:30 tôi lên phòng.",
      "22:15 tôi đi cầu thang phụ xuống thư phòng để không ai thấy. Thịnh nói anh ta bị ung thư gan, sống không quá nửa năm, sáng mai sẽ nói hết chuyện năm 1986 với Quân và luật sư. Tôi van xin. Ông bác sĩ sáu mươi mốt tuổi quỳ xuống van xin. Anh ta chỉ nói: \"Mười năm rồi, tôi không giữ nổi nữa.\" Cốc trà gừng trên bàn mới vơi vài ngụm, anh ta tỉnh táo, giọng sang sảng. 22:28 anh ta cầm tẩu thuốc đứng dậy: \"Đến giờ rượu của tôi rồi. Anh về đi.\" Anh ta đi về phía phòng khách, xuống bếp. Tôi lên cầu thang phụ, về phòng lúc 22:30. Đó là lần cuối tôi thấy anh ta còn sống, khỏe mạnh như một con bò mộng.",
      "22:50 mất điện. 22:52 tôi cầm đèn pin xuống phòng khách bằng cầu thang chính. 22:55 có tiếng vỡ ở hành lang đông. 22:58 bà Lan cầm nến xuống, rồi Tư bước vào, nói làm vỡ bình, gõ cửa thư phòng không ai thưa. Bà Lan gạt đi: \"Anh Thịnh chắc ngủ rồi.\" Tôi thấy lạ, vì giờ này Thịnh phải đang ở kho, nhưng tôi không muốn ai biết tôi vừa ở cùng anh ta. 23:05 Tư nói vào kho tìm đèn bão. Tôi ngồi cạnh bà Lan đến 23:25 thì Tư hét lên.",
      "Tôi quỳ xuống bên Thịnh trên nền gạch nhà kho, và tim tôi như ngừng đập. Con ngươi co nhỏ như đầu kim. Sùi bọt mép. Áo ướt đẫm mồ hôi trong cái kho lạnh như băng. Bãi nôn. Và cái mùi hắc như tỏi. Bảy năm qua, đêm nào tôi cũng thấy lại cảnh ấy. Tôi biết ngay đây là gì. Tôi ngửi chiếc bình sứ trên kệ: chỉ có mùi rượu sâm, thơm phức. Không khớp. Nhưng nếu tôi nói \"ngộ độc thuốc trừ sâu\", công an sẽ mổ xác, sẽ hỏi bác sĩ gia đình đã từng gặp loại ngộ độc này chưa, sẽ lật lại mọi tờ giấy tôi từng ký ở đồn điền này. Năm 1989. Rồi năm 1986. Nên tôi đứng dậy, nói to: \"Đột quỵ. Rượu với thuốc ngủ, ở tuổi anh ấy thì không qua khỏi.\" Và cả nhà quay sang nhìn bà Lan.",
      "Trước mặt mọi người, câu chuyện của tôi phải là: \"21:30 tôi lên phòng đọc sách, không ra khỏi phòng cho đến khi mất điện. Thịnh chết vì đột quỵ.\" Tôi không giết Thịnh. Nhưng có người đã giết anh ta, bằng đúng thứ thuốc năm 1989, và tôi đang che cho kẻ đó bằng chính lời khám của mình. Đêm nay tôi phải tìm ra kẻ đó, mà không để phong bì xanh trong két bị mở ra trước mặt thằng Quân."
     ],
     "missionsText": [
      "Bỏ phiếu trúng người thật sự đã giết Thịnh (+3 điểm).",
      "Chuyện năm 1986 không bị lộ. Phong bì xanh vẫn nằm trong két sắt thư phòng, ở vòng điều tra 2 ai lục thư phòng là có thể rút được. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +2 điểm.",
      "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."
     ]
    },
    {
     "id": "NV4",
     "name": "Tô Ngọc Diệp",
     "short": "Cô Diệp",
     "age": 28,
     "gender": "nữ",
     "role": "Thư ký riêng, mới làm 8 tháng",
     "look": "Sơ mi xanh, khoác áo len cardigan",
     "room": "Phòng Diệp",
     "color": "#4f7fa8",
     "story": [
      "Ở biệt thự Hoa Sứ, ai cũng gọi tôi là cô Diệp, thư ký Tô Ngọc Diệp, hai mươi tám tuổi, gõ máy chữ nhanh và ít nói. Không ai biết tên thật của tôi là Nguyễn Ngọc Diệp. Tôi lấy họ mẹ để không ai trong đồn điền này nhớ ra cái tên Nguyễn Văn Bảy.",
      "Ba tôi là công nhân phun thuốc ở đồn điền Thịnh Phát. Năm 1989, khi tôi hai mươi mốt tuổi, ba đi làm về sau một ca phun thuốc, nôn thốc nôn tháo, rồi co giật trên chiếc chõng tre. Mấy chú cùng tổ cũng ngã bệnh. Ba mất sau hai ngày. Giấy chứng tử ghi \"sốt rét\", chữ ký bác sĩ nguệch ngoạc đến mức tôi không đọc ra tên ai. Nhà tôi nhận hai cây vàng \"tiền phúng\" kèm lời dặn đừng nói lung tung. Mẹ tôi cầm hai cây vàng đó mà khóc, vì nhà nghèo quá nên không dám trả lại.",
      "Bảy năm sau, tôi học đánh máy, đổi họ, xin vào làm thư ký cho chính người đàn ông đã mua sự im lặng của nhà tôi. Tám tháng nay ngày nào tôi cũng gõ thư cho ông ta, pha trà cho ông ta, và chờ. Tôi tin hồ sơ về những công nhân ngã bệnh năm 1989 nằm trong két sắt thư phòng. Đó là thứ duy nhất có thể trả lại cho ba tôi một cái chết có tên thật. Tôi phải giấu mình là ai. Một đứa con gái đổi họ để lẻn vào nhà kẻ thù, đêm nay lại là người đầu tiên thấy xác ông ta: người ta chỉ cần biết đến đó là đã đủ kết tội tôi, không cần nghe thêm chữ nào.",
      "Kỳ lạ là ông Thịnh đối xử với tôi tốt đến lạ. Bà Lan vì thế mà nhìn tôi như nhìn kẻ thù. Cậu Quân từng tán tỉnh, tôi né đi. Chỉ có chú Tư quản gia là hiền lành, hay phần cơm cho tôi. Còn bác sĩ Hiền thì tôi chỉ biết là bác sĩ của gia đình.",
      "21:10, ông Thịnh gọi tôi vào thư phòng đọc cho tôi đánh máy tờ \"Việc sáng 25/12\". Có một dòng tôi nhớ nguyên: \"10:00 — Nói với Quân chuyện mẹ nó năm 1986. Bác sĩ Hiền phải có mặt.\" Khi ông mở két cất bản chính, tôi thấy bên trong có ba phong bì: xanh, vàng và nâu. Phong bì nâu ghi \"Cầu Đất 1989\". Tôi kịp nhìn ông xoay mã: 1, 9, 8, còn số cuối bị tay ông che mất. 21:40 ông cho tôi về.",
      "Tám tháng nay tôi biết thói quen của ông: 22:30 xuống kho uống rượu, nửa tiếng sau mới lên. Đêm nay là đêm cuối trước khi luật sư mang phong bì nâu về Sài Gòn. 22:33 tôi sang cánh đông. Thư phòng còn sáng đèn, không có ai. Tôi quỳ trước két, thử từng số cuối: 1980, 1981, 1982... Đến lượt thứ sáu thì tôi nghe thấy tiếng thở. Ngay sau tấm rèm cạnh cửa sổ. Dưới mép rèm thò ra một vạt vải nhung đỏ đô. Cả nhà này chỉ có một người mặc áo dài nhung đỏ. 22:37 tôi bỏ chạy.",
      "22:38 tôi vào bếp cho tay bớt run. Chú Tư ngồi cạnh bếp lò, ấm nước đang sôi, người phảng phất mùi rượu. Tôi xin nước nóng rồi ngồi lại. Khoảng 22:40, từ phía nhà kho sau lưng chú Tư vọng ra một tiếng loảng xoảng, rồi tiếng nôn khan, tiếng rên ư ử rất khẽ. Tôi đứng bật dậy. Chú Tư không quay đầu, chỉ nói: \"Chuột đấy cô. Kho để cả bao gạo, đêm nào chả thế. Ngồi xuống đi.\" Rồi một mùi hắc như tỏi thoảng ra. Tôi biết mùi ấy. Năm 1989, ba tôi đi làm về, quần áo ám đúng cái mùi ấy, rồi nôn, rồi co giật trên chõng tre. Tôi ngồi xuống. Tôi đã ngồi xuống. Tôi tự nhủ: không phải đâu, mình nhớ nhầm. Nhưng có một phần trong tôi biết ai đang ở trong kho giờ ấy, và phần ấy đã chọn ngồi yên.",
      "22:45 cậu Quân vào từ cửa sau, ướt sũng, giày dính bùn, xin chú Tư đừng nói với ai. 22:47 tôi về phòng. 22:50 mất điện. 22:55 có tiếng đồ vỡ. 23:00 tôi cầm đèn pin xuống phòng khách. Chú Tư nói vừa làm vỡ bình, gõ cửa thư phòng không thấy ông chủ thưa. Bà Lan bảo ông chủ ngủ rồi. Hai người đó đều biết thư phòng không có ai. Từ 23:10 đến 23:20 tôi đi lấy thêm nến ở tủ chăn khăn đầu cầu thang phụ tầng hai.",
      "23:25 chú Tư hét lên từ nhà kho. Tôi chạy tới. Ông Thịnh nằm nghiêng trên nền gạch, mắt mở trừng, con ngươi nhỏ như đầu kim, khóe miệng sùi bọt. Đúng như ba tôi. Bác sĩ Hiền nói: đột quỵ. Tôi suýt hét lên rằng ông nói dối. Nhưng một cô thư ký thì sao biết ngộ độc trông như thế nào? Câu hỏi tiếp theo sẽ là: cô là ai?",
      "Tôi không giết ông ta. Bảy năm nay tôi mơ thấy ông ta chết, và đêm nay tôi đã ngồi cách ông ta một bức tường, nghe ông ta chết, mà không đứng dậy. Đêm nay tôi phải cầm được phong bì nâu, không để ai biết tôi là con gái của ai, và tìm ra kẻ đã dùng đúng thứ thuốc đã giết ba tôi."
     ],
     "missionsText": [
      "Bỏ phiếu trúng người thật sự đã giết ông Thịnh (+3 điểm).",
      "Lấy được phong bì màu nâu trong két sắt thư phòng (danh sách công nhân ngộ độc năm 1989 và giấy chứng tử của ba tôi), và cuối ván nó đang nằm trong tay tôi (+2 điểm).",
      "Giữ kín căn phòng của tôi: tấm ảnh ba tôi, giấy khai sinh và mẩu báo cũ ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa chúng ra cho cả bàn xem, tôi được +1 điểm."
     ]
    },
    {
     "id": "NV5",
     "name": "Mai Văn Tư",
     "short": "Chú Tư",
     "age": 58,
     "gender": "nam",
     "role": "Quản gia, làm cho nhà họ Lương 32 năm",
     "look": "Áo đen quản gia",
     "room": "Phòng Tư",
     "color": "#6f7a68",
     "story": [
      "Tôi là Mai Văn Tư, năm mươi tám tuổi, quản gia nhà họ Lương. Tôi vào làm ở đây từ năm hai mươi sáu tuổi, tính đến nay đã ba mươi hai năm. Tôi thuộc từng tiếng kẹt của cánh cửa, từng bậc thang kêu cót két, từng tiếng chuông của chiếc đồng hồ quả lắc trong thư phòng. Tối nào đúng 18 giờ tôi cũng lên dây nó và chỉnh giờ theo đài, rồi ghi vào sổ công việc. Hai chục năm nay nó chưa sai một phút.",
      "Cậu Quân do tay tôi bế từ lúc còn đỏ hỏn. Bà Ngân mất rồi, ông chủ bận bịu, nên cậu lớn lên bên cạnh tôi nhiều hơn bên cha. Cậu hư thì tôi biết, nhưng với tôi cậu vẫn là thằng bé hay trốn ra vườn trà. Ông chủ nghiêm khắc, nhưng ông từng cưu mang tôi lúc khó, cái ơn ấy tôi chưa bao giờ quên. Bà Lan thì tôi không ưa, người đàn bà bước vào nhà khi mộ bà Ngân cỏ còn chưa xanh. Bác sĩ Hiền thì tôi quen mấy chục năm. Cô Diệp hiền lành, dễ mến, tôi hay để phần cơm cho cô.",
      "Vợ tôi mất sớm, con trai tôi mất vì tai nạn, để lại thằng Bin. Năm 1994 thằng Bin bị bệnh tim, bác sĩ nói phải mổ ở Sài Gòn, không mổ thì không qua nổi năm. Tôi không có tiền. Tôi cũng không dám hỏi ông chủ, vì cả đời ông chưa cho ai vay một đồng. Thế là tôi làm cái việc cả đời tôi chưa từng nghĩ mình sẽ làm. Tôi lén đem bán chiếc bình men lam Chu Đậu thế kỷ 15 trong tủ kính hành lang cho một tay buôn đồ cổ, được mười tám cây vàng, rồi đặt vào đó một chiếc bình giả làm ở Bát Tràng. Thằng Bin được mổ, giờ nó chạy nhảy khỏe mạnh. Hai năm không ai hay biết. Đêm nào tôi cũng đi ngang cái tủ kính đó và cúi mặt xuống.",
      "Nếu chuyện này lộ ra, tôi thành thằng ăn cắp già trước mặt cậu Quân. Tôi sẽ đi tù, thằng Bin mới bảy tuổi không còn ai nuôi. Tôi đã hứa với con trai tôi trước khi nó nhắm mắt là sẽ nuôi thằng Bin nên người.",
      "Ba mươi năm nay, chiều nào đúng 18:00 tôi cũng rót rượu sâm từ chum ra chiếc bình sứ nhỏ, đặt sẵn cùng chiếc chén trên kệ trong kho cho ông chủ. Kho ấy cũng là nơi tôi cất can thuốc trừ sâu Wofatox còn thừa từ năm 1989, sau cái đợt phun thuốc làm chết người. Chính tay tôi giặt quần áo cho mấy người công nhân ấy. Tôi biết thứ thuốc đó làm gì với con người.",
      "Tối nay trong bữa ăn, ông chủ nói trước mặt mọi người: \"Tư, trước 11 giờ đêm nay mang cái bình Chu Đậu vào thư phòng.\" 21:00 tôi mang ấm trà vào thư phòng, ông nhìn tôi rất lâu: \"Trước 11 giờ mang bình vào đây. Rồi tao với mày nói chuyện. Tao biết hết rồi, Tư.\" Tôi về phòng, ngồi nhìn bức ảnh thằng Bin. Tôi nghĩ đến cái còng, đến trại giam, đến thằng Bin đứng khóc ở cổng. 21:40 tôi đeo đôi găng tay cao su, vào kho, lấy can Wofatox trên ngăn cao nhất, dùng cái phễu nhỏ rót vào bình rượu sâm của ông. Lắc đều. Đậy nút. Găng tay và phễu tôi nhét dưới gầm giường.",
      "21:50 bà Lan xuống bếp tự pha trà gừng, không cho tôi đụng tay vào. Tôi thấy bà lấy từ túi áo ra một gói giấy nhỏ, quay lưng về phía tôi. 22:20 tôi nghe cửa sau bếp kẹt mở, có ai đó ra ngoài. 22:30 tôi ra bếp đun nước. Ông chủ cầm tẩu đi qua bếp vào kho như mọi đêm, chỉ nói một câu: \"Tư, 11 giờ, nhớ đấy.\" Cửa kho khép lại sau lưng ông.",
      "22:38 cô Diệp vào xin nước nóng rồi ngồi lại, mặt cắt không còn hột máu. Khoảng 22:40, trong kho có tiếng chén rơi, tiếng nôn, tiếng rên. Cô Diệp đứng bật dậy. Tôi nói: \"Chuột đấy cô, ngồi xuống đi.\" Cô ngồi xuống. 22:45 cậu Quân vào cửa sau, ướt như chuột lột, xin tôi đừng nói với ai. Tôi gật đầu, như mọi lần. 22:47 cô Diệp về phòng, cậu Quân lên lầu.",
      "22:48 tôi mở cửa kho. Ông chủ nằm nghiêng trên nền gạch, mắt mở trừng, thở khò khè. Ông nhìn thấy tôi, môi mấp máy: \"Tư... trong túi... tờ giấy...\". Tôi đứng ở cửa, không bước vào, không chạy đi gọi ai, cho tới khi ông im hẳn. 22:50 mất điện. Trong bóng tối, tôi làm việc mà tôi đã tính sẵn: lấy cái bình có thuốc, múc rượu từ chum rót đầy một chiếc bình sứ khác giống hệt, đặt lại chỗ cũ trên kệ, để ai ngửi cũng chỉ thấy rượu sâm. Chiếc chén ông đánh rơi thì lăn đâu mất trong bóng tối, tôi lần mãi không thấy. Tôi mang cái bình có thuốc ra bồn rửa trong bếp, đổ sạch, rửa kỹ, úp lên giá.",
      "22:52 tôi thắp nến, lên hành lang đông, lấy cái bình trong tủ kính. 22:55, trước cửa thư phòng, tôi buông tay cho nó rơi. Tôi gõ cửa thật to: \"Ông ơi, con lỡ tay làm vỡ bình.\" Tôi biết trong đó không có ai. Tôi chỉ cần cả nhà nghe thấy, và tin rằng ông chủ đang ngủ trong thư phòng. 22:58 tôi về phòng khách. 23:05 tôi nói vào kho tìm đèn bão. Hai mươi phút một mình với xác ông chủ: tôi lau miệng can thuốc, đặt lên chỗ cũ, lần tìm chiếc chén mà vẫn không thấy. 23:25 tôi hét lên, như một người vừa tìm thấy chủ mình.",
      "Trước mặt mọi người, câu chuyện của tôi phải là: \"22:00 đến 22:30 tôi ở trong phòng, 22:30 đến 22:47 ngồi trong bếp, không thấy ông chủ đi qua. 22:55 lỡ tay làm vỡ bình, gõ cửa không ai thưa. 23:05 vào kho tìm đèn bão, 23:25 thấy ông nằm khuất sau kệ.\" Bác sĩ Hiền nói đột quỵ, và cả nhà nhìn bà Lan. Trời giúp tôi. Nhưng tôi biết còn những kẽ hở: chiếc chén lăn đâu đó trong kho, cái bình vừa rửa trên giá bếp, can thuốc trên ngăn cao, đôi găng tay dưới gầm giường tôi, và tờ giấy gì đó trong túi áo ông chủ mà tôi đã không dám lục. Tôi đã giết ông chủ. Đêm nay không ai được biết, vì thằng Bin."
     ],
     "missionsText": [
      "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+5 điểm).",
      "Khi bỏ phiếu, đa số mọi người tin rằng ông chủ chết vì đột quỵ, như lời bác sĩ Hiền (+2 điểm).",
      "Giữ kín căn phòng của tôi: biên nhận bán bình, giấy ra viện của thằng Bin, đôi găng tay và cái phễu dưới gầm giường. Ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa chúng ra cho cả bàn xem, tôi được +1 điểm."
     ],
     "culprit": true
    }
   ],
   "cards": {
    "scene": [
     {
      "id": "V1-01",
      "star": false,
      "loc": "Nhà kho",
      "title": "Thi thể",
      "kind": "Then chốt",
      "text": "Ông Thịnh nằm nghiêng trên nền gạch nhà kho, cạnh kệ rượu, chiếc tẩu rơi bên tay. Mắt mở trừng, con ngươi co nhỏ như đầu kim. Khóe miệng sùi bọt, áo sơ mi ướt đẫm mồ hôi dù trong kho lạnh buốt. Cạnh đó là một bãi nôn. Không có vết thương nào ngoài một vết trầy nhỏ ở trán do ngã. Trong kho phảng phất mùi hắc như tỏi.",
      "gm": "Triệu chứng ngộ độc thuốc trừ sâu phospho hữu cơ (Wofatox), không phải đột quỵ. Hiền nói dối."
     },
     {
      "id": "V1-02",
      "star": false,
      "loc": "Nhà kho",
      "title": "Kệ rượu",
      "kind": "Then chốt",
      "text": "Trên kệ, cạnh chum rượu sâm lớn, là chiếc bình sứ nhỏ ông Thịnh vẫn uống mỗi tối. Bình gần đầy, nút đậy chặt, ngửi chỉ thấy mùi rượu sâm thơm. Lạ là quanh miệng chum còn một vệt rượu ướt và chiếc gáo múc vẫn nhỏ giọt, như vừa có người múc rượu chưa lâu, trong khi rượu được rót sẵn từ 18:00.",
      "gm": "Bình trên kệ đã bị thay bằng một bình rượu sạch, rót mới từ chum sau khi ông Thịnh uống."
     },
     {
      "id": "V1-03",
      "star": false,
      "loc": "Nhà kho",
      "title": "Chiếc chén",
      "kind": "Then chốt",
      "text": "Lăn khuất dưới gầm kệ, giữa mấy bao gạo: chiếc chén sứ nhỏ, đáy còn vài giọt rượu. Ngửi thấy mùi rượu sâm lẫn một mùi hắc như tỏi, giống mùi trong kho.",
      "gm": "Chén có độc, bình trên kệ không: thuốc độc nằm trong bình rượu ông đã uống, và bình đó đã bị tráo."
     }
    ],
    "r1": [
     {
      "id": "V1-04",
      "star": false,
      "loc": "Thư phòng",
      "title": "Thư phòng trống",
      "kind": "Nhiễu",
      "text": "Thư phòng tối, đèn dầu chưa thắp. Ghế bành trống, giá tẩu trống. Trên bàn, cốc trà gừng mật ong còn khoảng ba phần tư, đáy có cặn bột trắng, mùi đắng của thuốc an thần, không có mùi hắc.",
      "gm": "Ông Thịnh rời thư phòng trước khi mất điện. Trà có thuốc ngủ của Lan, nhưng ông mới uống vài ngụm và thuốc ngủ không gây sùi bọt, co đồng tử."
     },
     {
      "id": "V1-06",
      "star": false,
      "loc": "Thư phòng",
      "title": "Bản đánh máy",
      "text": "Tờ \"VIỆC SÁNG 25/12\": 9:00 Luật sư Phạm, ký di chúc mới, đưa luật sư phong bì vàng. 10:00 Nói với Quân chuyện mẹ nó năm 1986, bác sĩ Hiền phải có mặt. 11:00 Tư: chuyện cái bình. 14:00 Gọi Cầu Đất hỏi lô đất 20 ha, ai đã đến xem? Phong bì nâu: gửi luật sư mang về Sài Gòn.",
      "kind": "Động cơ",
      "gm": "Cho cả năm người một động cơ."
     },
     {
      "id": "V1-08",
      "star": false,
      "loc": "Hành lang đông",
      "title": "Mảnh bình vỡ",
      "text": "Mảnh gốm men lam vương đầy sàn trước cửa thư phòng, có vài giọt sáp nến. Một mảnh đáy in mực xanh: \"Bát Tràng 1993\".",
      "kind": "Động cơ",
      "gm": "Bình Chu Đậu là đồ giả. Trỏ về Tư. Tư đánh vỡ nó trước cửa thư phòng lúc 22:55."
     },
     {
      "id": "V1-15",
      "star": false,
      "loc": "Hành lang đông",
      "title": "Tủ kính",
      "kind": "Động cơ",
      "text": "Tủ kính ở hành lang đông còn một chỗ trống trên đế gỗ, tấm nhãn đồng ghi \"Bình men lam Chu Đậu, thế kỷ 15\". Chốt tủ có vết cạy cũ đã được đánh xi che lại. Lớp bụi dưới đế bình mỏng hơn hẳn các ngăn khác, như chiếc bình từng bị nhấc ra rồi đặt cái khác vào.",
      "gm": "Bình thật đã bị đánh tráo từ lâu. Cùng mảnh \"Bát Tràng 1993\" chỉ về bí mật của Tư."
     },
     {
      "id": "V1-10",
      "star": false,
      "loc": "Vườn",
      "title": "Dấu giày",
      "text": "Dưới cửa sổ thư phòng có dấu giày nam cỡ lớn in trên bùn đỏ, mũi giày quay vào cửa sổ, rồi đi tiếp về phía cửa sau bếp. Cửa sổ vẫn cài chốt từ bên trong, rèm hở một khe, bậu cửa khô ráo: người này chỉ đứng ngoài nhìn vào.",
      "kind": "Nhiễu",
      "gm": "Của Quân, đứng nhìn vào thư phòng lúc 22:38: thư phòng đã trống."
     },
     {
      "id": "V1-11",
      "star": false,
      "loc": "Vườn",
      "title": "Cổng sau",
      "text": "Ở cổng sau có một đầu lọc thuốc lá Jet còn mới, đúng loại Quân hút cả tối ở phòng khách, và vết bánh xe máy lạ trên đất ướt, như vừa có người đi xe máy tới rồi quay về.",
      "kind": "Nhiễu",
      "gm": "Quân ra cổng sau gặp người đòi nợ (Hai Sẹo). Nối với giấy nợ ở phòng Quân."
     },
     {
      "id": "V1-13",
      "star": false,
      "loc": "Bếp",
      "title": "Sổ công việc của chú Tư",
      "kind": "Hỗ trợ",
      "text": "\"24/12. 18:00 lên dây đồng hồ thư phòng. 18:00 rót rượu sâm từ chum ra bình nhỏ, để sẵn chén trên kệ kho cho ông chủ (như mọi tối). 21:00 mang trà vào thư phòng.\"",
      "gm": "Tư là người rót rượu, biết rõ bình để đâu. Rượu rót lúc 18:00, vậy ai múc rượu từ chum sau đó (V1-02)?"
     },
     {
      "id": "V1-14",
      "star": false,
      "loc": "Phòng khách",
      "title": "Gói giấy cạnh lò sưởi",
      "text": "Trong sọt rác cạnh lò sưởi phòng khách có một gói giấy nhỏ vo tròn, còn dính bột trắng. Giấy in tên một nhà thuốc ở Đà Lạt và dòng \"Đơn của bà Hà Thu Lan\".",
      "kind": "Nhiễu",
      "gm": "Lan bỏ thuốc ngủ vào trà gừng lúc 22:00 khi đi ngang phòng khách. Thuốc làm ông Thịnh buồn ngủ, không phải thứ giết ông."
     },
     {
      "id": "V1-16",
      "star": true,
      "loc": "Bếp",
      "title": "Giá úp bát",
      "kind": "Then chốt",
      "text": "Trên giá úp bát có một chiếc bình sứ nhỏ giống hệt bình rượu của ông Thịnh, vừa rửa, còn ướt sũng, trong khi bát đĩa bữa tối đã khô từ lâu. Lỗ thoát nước bồn rửa bốc lên mùi hắc như tỏi.",
      "gm": "Bình rượu có độc đã bị đổ đi và rửa ở đây. Tư ở bếp gần như cả tối."
     },
     {
      "id": "V1-17",
      "star": false,
      "loc": "Nhà kho",
      "title": "Can thuốc trừ sâu",
      "kind": "Then chốt",
      "text": "Trên ngăn cao nhất của kệ, sau mấy bao gạo: một can thuốc trừ sâu Wofatox, nhãn \"Đồn điền Thịnh Phát - 8/1989\". Lớp bụi dày trên thân can, nhưng nắp và miệng can bị lau sạch bong.",
      "gm": "Nguồn chất độc, cùng loại đã làm chết công nhân năm 1989. Mồi nghi Diệp (trả thù) và Hiền (biết rõ loại thuốc). Người lau can là người quen chỗ để đồ trong kho."
     },
     {
      "id": "V1-18",
      "star": false,
      "loc": "Nhà kho",
      "title": "Tàn thuốc",
      "kind": "Nhiễu",
      "text": "Trên bậu cửa nhà kho có một đầu lọc thuốc lá Jet, tàn thuốc rơi trên kệ ngay cạnh chỗ đặt bình rượu.",
      "gm": "Quân vào kho lúc 22:20, cầm bình rượu lên ngửi rồi đặt xuống. Mồi nghi Quân."
     },
     {
      "id": "V1-19",
      "star": false,
      "loc": "Phòng khách",
      "title": "Sọt rác cạnh lò sưởi",
      "kind": "Hỗ trợ",
      "text": "Trong sọt rác, dưới gói giấy thuốc, có mấy que diêm cháy dở và một mẩu nến. Trên thảm cạnh cửa thông sang hành lang đông có vệt sáp nến và vài mảnh gốm men lam nhỏ dính dưới đế giày ai đó mang vào.",
      "gm": "Mảnh bình vỡ được mang vào phòng khách từ hành lang đông: Tư đi từ chỗ vỡ bình về phòng khách lúc 22:58."
     }
    ],
    "twist": [
     {
      "id": "T-01",
      "star": false,
      "loc": "Nhà kho",
      "title": "Túi áo gi-lê",
      "kind": "Then chốt",
      "text": "Khi đưa thi thể lên sofa, từ túi áo gi-lê của ông Thịnh rơi ra một tờ giấy gấp tư, chữ ông: \"Cho thằng Bin, cháu chú Tư, 5 cây vàng chữa bệnh. Đưa Tư tối 24. Chuyện cái bình bỏ qua.\"",
      "gm": "Ông Thịnh định đưa tờ giấy cho Tư lúc 23:00. Ông đã tha thứ. Tư không biết."
     },
     {
      "id": "T-02",
      "star": false,
      "loc": "Thư phòng",
      "title": "Thư bệnh viện",
      "text": "Trong túi áo gi-lê của ông Thịnh: thư của Bệnh viện Chợ Rẫy, ngày 2/12/1996: \"Ung thư gan giai đoạn cuối, tiên lượng 3 đến 6 tháng.\"",
      "kind": "Động cơ",
      "gm": "Giải thích vì sao ông muốn nói hết sự thật. Cũng là lý do Hiền dễ nói \"đột quỵ\"."
     },
     {
      "id": "T-03",
      "star": false,
      "loc": "Thư phòng",
      "title": "Bản nháp di chúc mới",
      "text": "Trong ngăn kéo bàn: \"Quân thừa kế đồn điền, với điều kiện không bán đất trong 10 năm. Lan: căn nhà ở Sài Gòn, không gì thêm. Một phần ba vàng và tiền: cho con gái của Nguyễn Văn Bảy, công nhân đồn điền mất năm 1989, để chuộc lỗi. Tư: 5 cây vàng cho thằng Bin chữa bệnh.\"",
      "kind": "Động cơ",
      "gm": "Tư được 5 cây vàng. Lan mất gần hết. Bất ngờ cho Diệp."
     }
    ],
    "r2": [
     {
      "id": "V2-01",
      "star": true,
      "loc": "Thư phòng",
      "title": "Sổ tay da",
      "text": "Rơi khuất dưới gầm bàn. Trang cuối, nét bút máy: \"24/12. 22h30 — D. Phải nói cho xong, trước khi Quân nghe từ người khác.\"",
      "kind": "Then chốt",
      "gm": "D là \"Doctor\": Hiền ở thư phòng 22:15 đến 22:28. Mồi nghi Hiền."
     },
     {
      "id": "V2-02",
      "star": false,
      "loc": "Thư phòng",
      "title": "Lọ thuốc giảm đau",
      "kind": "Nhiễu",
      "text": "Trong ngăn kéo bàn: lọ thuốc giảm đau Morphin của Bệnh viện Chợ Rẫy, kê cho ông Thịnh, còn gần đầy.",
      "gm": "Ông Thịnh không chết vì quá liều thuốc giảm đau."
     },
     {
      "id": "V2-04",
      "star": false,
      "loc": "Thư phòng",
      "title": "Phong bì nâu",
      "kind": "Động cơ",
      "text": "Trong két (mã 1986). Ghi \"Cầu Đất 1989\". Danh sách 7 công nhân ngộ độc thuốc Wofatox sau đợt phun tháng 8/1989, một người chết: Nguyễn Văn Bảy. Kèm bản sao giấy chứng tử ghi \"sốt rét\", chữ ký: BS Đỗ Văn Hiền.",
      "gm": "Nối Hiền với loại thuốc này: Hiền biết rõ triệu chứng, nên chữ \"đột quỵ\" là cố ý."
     },
     {
      "id": "V2-14",
      "star": false,
      "loc": "Thư phòng",
      "title": "Phong bì xanh",
      "kind": "Động cơ",
      "text": "Trong két. Ghi \"1986\". Giấy tờ viết tay của ông Thịnh: đêm 14/3/1986 bác sĩ Hiền say rượu, tiêm cho bà Ngân liều thuốc gấp mười, rồi ký giấy chứng tử ghi nhồi máu cơ tim.",
      "gm": "Bí mật của Hiền."
     },
     {
      "id": "V2-05",
      "star": false,
      "loc": "Phòng Quân",
      "title": "Giày và áo khoác",
      "text": "Dưới gầm giường: đôi giày da cỡ 42 ướt sũng, đế bám bùn đỏ. Áo khoác dạ nâu treo trên ghế, ướt sũng, túi áo còn bao thuốc Jet.",
      "kind": "Hỗ trợ",
      "gm": "Quân ra vườn đêm nay."
     },
     {
      "id": "V2-06",
      "star": false,
      "loc": "Phòng Quân",
      "title": "Giấy ủy quyền",
      "text": "Giấy ủy quyền bán 20 ha đất ở Cầu Đất ngày 10/12/1996, ký tên Lương Bá Thịnh, nét chữ ký nghiêng khác thường. Kèm mảnh giấy: \"Hai Sẹo: 60 cây. Hạn cuối Tết.\"",
      "kind": "Động cơ",
      "gm": "Bí mật của Quân."
     },
     {
      "id": "V2-03",
      "star": false,
      "loc": "Phòng Lan",
      "title": "Hộp phấn",
      "kind": "Động cơ",
      "text": "Dưới đáy hộp phấn: phong bì vàng lấy từ két, bên trong là báo cáo thám tử: bà Lan thường xuyên gặp anh Khoa, nhạc công ở Sài Gòn; ba năm qua chuyển cho anh ta khoảng 40 cây vàng.",
      "gm": "Lan đã mở két (22:32) và lấy phong bì của mình. Bí mật của Lan, không liên quan cái chết."
     },
     {
      "id": "V2-07",
      "star": false,
      "loc": "Phòng Lan",
      "title": "Vỉ thuốc và thư",
      "text": "Vỉ Diazepam 5 mg, đơn của BS Đỗ Văn Hiền, vỉ mới mở hôm qua đã mất 3 viên. Thư viết dở: \"Anh Khoa yêu, sau Tết em sẽ rời khỏi ngôi nhà này. Chỉ cần lấy lại được cái phong bì...\"",
      "kind": "Động cơ",
      "gm": "1 viên đêm qua, 2 viên tối nay. Thuốc ngủ không gây sùi bọt."
     },
     {
      "id": "V2-08",
      "star": false,
      "loc": "Phòng Hiền",
      "title": "Sách y khoa",
      "kind": "Hỗ trợ",
      "text": "Trên bàn, cuốn sách y khoa mở ở trang \"Ngộ độc phospho hữu cơ\": đồng tử co nhỏ, vã mồ hôi, sùi bọt, nôn, mùi tỏi. Dòng chữ được gạch chân bằng bút chì, nét run. Cạnh đó là lá thư viết dở: \"Quân, chú có lỗi với mẹ con...\"",
      "gm": "Hiền biết đây là ngộ độc và đã nói dối. Mồi nghi Hiền."
     },
     {
      "id": "V2-10",
      "star": false,
      "loc": "Phòng Diệp",
      "title": "Ảnh và giấy tờ",
      "kind": "Động cơ",
      "text": "Ảnh một người đàn ông mặc áo công nhân Thịnh Phát, mặt sau ghi \"Ba — Cầu Đất 1988\". Giấy khai sinh: Nguyễn Ngọc Diệp, cha Nguyễn Văn Bảy. Sổ tay ghi \"1 9 8 ?\", các số 0 đến 5 bị gạch. Một mẩu báo cũ năm 1989 về \"công nhân đồn điền ngã bệnh\", chữ \"thuốc phun\" được khoanh tròn.",
      "gm": "Diệp là con ông Bảy, có lý do trả thù bằng chính loại thuốc ấy. Mồi nghi Diệp."
     },
     {
      "id": "V2-11",
      "star": true,
      "loc": "Phòng Tư",
      "title": "Dưới gầm giường",
      "kind": "Then chốt",
      "text": "Biên nhận viết tay: \"Nhận bình men lam Chu Đậu, 18 cây vàng, 6/1994\", kèm giấy ra viện của bé Mai Văn Bin, mổ tim tháng 7/1994. Dưới gầm giường: một đôi găng tay cao su và cái phễu nhỏ, đầu ngón găng còn mùi hắc như tỏi.",
      "gm": "Bí mật bình Chu Đậu của Tư, và dụng cụ rót thuốc độc."
     }
    ]
   },
   "ballot": {
    "culprit": {
     "label": "Ai là hung thủ?",
     "answer": "NV5"
    },
    "time": {
     "label": "Ông Thịnh chết vì gì?",
     "short": "Nguyên nhân",
     "options": [
      {
       "id": "stroke",
       "text": "Đột quỵ vì rượu và thuốc ngủ"
      },
      {
       "id": "tea",
       "text": "Thuốc ngủ trong cốc trà gừng"
      },
      {
       "id": "wine",
       "text": "Thuốc trừ sâu trong bình rượu sâm"
      },
      {
       "id": "morphine",
       "text": "Quá liều thuốc giảm đau"
      }
     ],
     "answer": "wine",
     "scoreText": "Đúng nguyên nhân (thuốc trừ sâu trong rượu sâm)"
    },
    "motive": {
     "label": "Động cơ của hung thủ là gì?",
     "options": [
      {
       "id": "m1986",
       "text": "Che giấu cái chết của bà Ngân năm 1986"
      },
      {
       "id": "vase",
       "text": "Che giấu chuyện bán trộm bình Chu Đậu"
      },
      {
       "id": "m1989",
       "text": "Trả thù cho cái chết của công nhân năm 1989"
      },
      {
       "id": "affair",
       "text": "Ngăn bí mật ngoại tình và tiền bạc bị lộ"
      }
     ],
     "answer": "vase"
    }
   },
   "scoring": {
    "innocent": {
     "culprit": 3,
     "time": 1,
     "motive": 1
    },
    "missions": {
     "NV1": [
      {
       "type": "cardHidden",
       "card": "V2-06",
       "pts": 2,
       "text": "Giữ kín được giấy ủy quyền bán đất giả chữ ký"
      },
      {
       "type": "notTopVoted",
       "who": "NV1",
       "pts": 1,
       "text": "Quân không bị nhiều phiếu nhất"
      }
     ],
     "NV2": [
      {
       "type": "cardHidden",
       "card": "V2-03",
       "pts": 2,
       "text": "Giữ kín được phong bì vàng trong hộp phấn"
      },
      {
       "type": "notTopVoted",
       "who": "NV2",
       "pts": 1,
       "text": "Bà Lan không bị nhiều phiếu nhất"
      }
     ],
     "NV3": [
      {
       "type": "cardHidden",
       "card": "V2-14",
       "pts": 2,
       "text": "Giữ kín được phong bì xanh chuyện năm 1986"
      },
      {
       "type": "notTopVoted",
       "who": "NV3",
       "pts": 1,
       "text": "Bác sĩ Hiền không bị nhiều phiếu nhất"
      }
     ],
     "NV4": [
      {
       "type": "holdsCard",
       "card": "V2-04",
       "pts": 2,
       "text": "Cuối ván đang giữ phong bì nâu"
      },
      {
       "type": "cardHidden",
       "card": "V2-10",
       "pts": 1,
       "text": "Giữ kín được ảnh ba, giấy khai sinh và mẩu báo"
      }
     ],
     "NV5": [
      {
       "type": "notTopVoted",
       "who": "NV5",
       "pts": 5,
       "text": "Chú Tư không bị nhiều phiếu nhất"
      },
      {
       "type": "majority",
       "q": "time",
       "value": "stroke",
       "pts": 2,
       "text": "Đa số tin ông Thịnh chết vì đột quỵ"
      },
      {
       "type": "cardHidden",
       "card": "V2-11",
       "pts": 1,
       "text": "Giữ kín được biên nhận, găng tay và phễu"
      }
     ]
    }
   },
   "solution": {
    "summary": "Hung thủ là chú Mai Văn Tư. Ông Thịnh không đột quỵ: ông chết vì thuốc trừ sâu Wofatox mà Tư rót vào bình rượu sâm ông uống mỗi tối ở nhà kho. Ông uống lúc 22:30, gục khoảng 22:40, chết trước 22:50. Tư tráo bình, rửa bình độc, rồi đánh vỡ bình Chu Đậu và gõ cửa thư phòng để cả nhà tin ông chủ đang ngủ trên đó.",
    "chain": [
     [
      "Không phải đột quỵ",
      "Con ngươi co như đầu kim, sùi bọt, vã mồ hôi, nôn, mùi hắc như tỏi (V1-01): ngộ độc thuốc trừ sâu. Hiền biết rõ triệu chứng này từ năm 1989 (V2-04, V2-08) nên chữ \"đột quỵ\" là cố ý nói dối. Thuốc ngủ của Lan không gây ra những dấu hiệu ấy (V1-04, V2-07)."
     ],
     [
      "Độc ở đâu",
      "Chén dưới gầm kệ có mùi hắc (V1-03), còn bình trên kệ chỉ có rượu sạch, rót mới từ chum (V1-02) dù rượu được rót sẵn từ 18:00 (V1-13). Bình độc đã bị tráo, rồi rửa ở bếp: bình còn ướt trên giá, lỗ thoát nước bốc mùi hắc (V1-16). Can Wofatox trong kho bị lau sạch nắp (V1-17)."
     ],
     [
      "Khi nào",
      "22:28 ông Thịnh còn khỏe, cầm tẩu đi xuống kho (lời Hiền). 22:38 thư phòng đã trống (lời Quân, Diệp, Lan). 22:40 đến 22:44 có tiếng chén rơi, tiếng nôn, tiếng rên trong kho (lời Diệp, Quân). Ông chết trong kho trước 22:50, không phải trong thư phòng."
     ],
     [
      "Ai nói dối về thư phòng",
      "22:55 Tư gõ cửa thư phòng và nói ông chủ không thưa, Lan nói ông đang ngủ: cả hai đều biết thư phòng trống. Lan giấu vì vừa lấy trộm phong bì vàng (V2-03). Tư giấu vì cần mọi người tin ông chủ còn sống trên thư phòng."
     ],
     [
      "Xác nhận Tư",
      "Tư rót rượu mỗi chiều và biết rõ kho (V1-13). Lúc Diệp nghe tiếng nôn trong kho, Tư nói \"chuột đấy\" và giữ cô ngồi yên (lời Diệp). Tư ở bếp một mình từ 22:47, ở kho một mình từ 23:05 đến 23:25 và là người \"tìm thấy\" xác. Hai tay Tư ướt, người nồng mùi rượu (lời Quân). Găng tay và phễu còn mùi hắc dưới gầm giường Tư (V2-11)."
     ],
     [
      "Loại trừ",
      "Quân có vào kho lúc 22:20 (V1-18) nhưng chỉ ngửi rồi đặt bình xuống; nếu Quân bỏ độc thì bình độc đã không bị tráo sau khi ông chết, lúc Quân ở trên lầu và ở nhà xe. Diệp ngồi cùng Tư suốt lúc ông hấp hối. Hiền ở trên lầu từ 22:30. Lan ở trên lầu từ 22:38 với phong bì vàng."
     ],
     [
      "Động cơ",
      "Bình Chu Đậu là đồ giả Bát Tràng (V1-08, V1-15), biên nhận bán bình (V2-11), \"11:00 Tư: chuyện cái bình\" (V1-06). Bi kịch: tờ giấy trong túi áo ông Thịnh để lại 5 cây vàng cho thằng Bin, và \"chuyện cái bình bỏ qua\" (T-01, T-03)."
     ]
    ],
    "epilogue": [
     {
      "who": "NV2",
      "say": "Bà Lan. Người tình ở Sài Gòn, bốn mươi cây vàng, và một gói thuốc ngủ trong cốc trà gừng. Đêm ấy bà mở được két, lấy được phong bì vàng, rồi nói dối rằng chồng mình đang ngủ trên thư phòng. Lời nói dối ấy đã che cho kẻ giết người thêm nửa tiếng.",
      "audio": "VIP-epi-0",
      "mood": "calm"
     },
     {
      "who": "NV1",
      "say": "Quân. Nợ cờ bạc, một chữ ký giả, và một cuộc hẹn dưới mưa ở cổng sau. Mười giờ bốn mươi hai, anh đứng cách cha một bức tường, nghe ông nôn, và nghĩ: ông già say rồi.",
      "audio": "VIP-epi-1",
      "mood": "calm"
     },
     {
      "who": "NV4",
      "say": "Cô Diệp. Con gái người công nhân chết năm 1989. Cô nhận ra mùi thuốc ấy, mùi trên áo ba cô ngày cuối cùng. Và cô đã ngồi xuống. Bản di chúc mới để lại cho cô một phần ba tài sản. Để chuộc lỗi.",
      "audio": "VIP-epi-2",
      "mood": "calm"
     },
     {
      "who": "NV3",
      "say": "Bác sĩ Hiền. Năm 1986, ông ký giấy cho bà Ngân. Năm 1989, ông ký chữ sốt rét. Đêm Giáng sinh năm 1996, ông nhìn con ngươi nhỏ như đầu kim, ngửi mùi tỏi hắc, và nói: đột quỵ. Lần thứ ba, ông che cho thứ thuốc ấy.",
      "audio": "VIP-epi-3",
      "mood": "calm"
     },
     {
      "who": "NV5",
      "say": "Và chú Tư. Ba mươi năm, chiều nào chú cũng rót cho ông chủ một bình rượu sâm. Đêm ấy chú rót thêm thứ thuốc đã giết người năm 1989. Chú đứng ở cửa kho nghe ông chủ gọi tên mình, nói về tờ giấy trong túi, và không bước vào. Tờ giấy ấy để lại năm cây vàng cho thằng Bin. Chuyện cái bình, ông chủ đã bỏ qua.",
      "mood": "slow",
      "audio": "VIP-epi-4"
     }
    ],
    "debrief": [
     "Ai đã tin chữ đột quỵ, và vì sao?",
     "Bốn người nghe hoặc ngửi thấy điều bất thường đêm ấy. Ai đã nói ra?"
    ]
   }
  }
 }
};
