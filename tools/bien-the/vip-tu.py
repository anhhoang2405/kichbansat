# Bản "Hồ sơ mở lại" cho cả 4 phòng VIP (HSVIP1-4): cùng nhân vật và bí mật gốc, nhưng đêm án mạng viết lại hoàn toàn.
# Ông Thịnh chết ở NHÀ KHO sau bếp vì thuốc trừ sâu Wofatox trong bình rượu sâm uống mỗi tối. Hung thủ: chú Tư. Không có trò đồng hồ.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from chung import *
ch = chars()

# ================= GIỚI THIỆU CHUNG =================
intro = [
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
]

# ================= NHÂN VẬT =================
Q = ch["NV1"]
Q["story"] = Q["story"][:4] + [
"Ăn xong, khoảng 20:30, tôi ngồi đánh cờ tướng với chú Hiền ở phòng khách. Chú đi cờ lơ đễnh, thua tôi liền hai ván, rồi 21:30 bảo mệt lên phòng. 21:45 tôi lấy hết can đảm vào thư phòng xin cha ba mươi cây vàng để khất nợ. Cha đập bàn, hét to tới mức chắc cả nhà đều nghe: \"Mày sẽ không có một xu!\" Lúc ông quay lưng, tôi nhét cây bút máy Parker vàng của ông vào túi làm tin với người của Hai Sẹo. 21:55 tôi đóng sầm cửa đi ra. Lúc chuông điểm 10 giờ, tôi thấy bà Lan bưng một cốc nước nóng đi về phía thư phòng, 22:10 bà quay ra, đi thẳng lên lầu.",
"22:20 tôi lẻn qua bếp định ra cửa sau. Bếp vắng. Cửa nhà kho khép hờ, tôi biết trên kệ có bình rượu sâm cha uống mỗi tối. Tay tôi run quá, tôi vào kho, cầm bình lên, mở nút ngửi, định làm một ngụm cho đỡ run. Rồi tôi nghĩ đến chuyện cha mà biết thì sao, lại đặt xuống. Tôi đứng đó hút vội nửa điếu Jet, gạt tàn lên kệ, rồi ra cửa sau, cánh cửa kẹt kêu một tiếng. Từ 22:25 đến 22:35 tôi đứng dưới mưa ở cổng sau với tay chân của Hai Sẹo, đưa hắn cây bút, van xin khất nợ đến Tết. Hắn cười khẩy, nổ xe máy bỏ đi.",
"Trên đường về, khoảng 22:38, tôi đi ngang cửa sổ thư phòng. Đèn trong phòng còn sáng nhưng không có ai, ghế bành trống trơn. Tôi đoán cha đã xuống kho uống rượu như mọi tối. Khoảng 22:42, tới gần cửa sau, ngang cái lỗ thông gió của nhà kho, tôi nghe bên trong có tiếng gì đổ, rồi tiếng nôn khan, tiếng rên ư ử. Một mùi hắc xộc ra, mùi tôi nhớ từ hồi bé theo cha ra đồi trà mùa phun thuốc. Tôi đứng sững dưới mưa. Tôi nghĩ: ông già say rồi, nôn ra đấy, kệ ông. Tôi ghét ông đến mức đã nghĩ như vậy. Tôi không gõ cửa.",
"22:45 tôi vào bếp bằng cửa sau, ướt sũng, giày bê bết bùn. Chú Tư và cô Diệp đang ngồi bên bếp lò. Cô Diệp mặt trắng bệch, cứ nhìn về phía cửa nhà kho. Tôi xin chú Tư đừng nói với ai là tôi ra ngoài, chú gật đầu như mọi lần. 22:47 tôi lên phòng bằng cầu thang chính, thay quần áo, nhét đôi giày dưới gầm giường. 22:50 điện tắt phụt. 22:55 dưới nhà có tiếng đồ vỡ rất lớn.",
"Tôi xuống phòng khách lúc 23:00. Chú Hiền, bà Lan, chú Tư, cô Diệp đều ở đó. Chú Tư nói lỡ tay làm vỡ bình trước cửa thư phòng, gõ cửa không thấy ông chủ thưa. Bà Lan vội nói: \"Anh Thịnh chắc ngủ rồi, đừng làm phiền.\" Tôi biết thư phòng không có ai, nhưng tôi im lặng. 23:05 bà Lan nhờ tôi ra nhà xe nổ máy phát điện. Tôi ở đó một mình đến 23:25, máy hết dầu, không nổ. Đang đi về qua vườn thì nghe tiếng chú Tư hét từ nhà kho. Tôi là người chạy tới đầu tiên. Chú Tư quỳ cạnh cha, hai bàn tay ướt nhẹp, người nồng mùi rượu sâm. Cha nằm đó, mắt mở trừng, miệng sùi bọt. Cái mùi hắc ấy vẫn còn trong kho.",
"Chú Hiền khám rồi bảo cha đột quỵ. Tôi muốn tin như vậy. Vì nếu không phải đột quỵ, thì lúc 22:42 tôi đã đứng cách cha một bức tường, nghe ông chết, và bỏ đi. Còn nữa: trên kệ có tàn thuốc Jet của tôi, trên bình rượu có dấu tay tôi. Tôi không giết cha. Đêm nay tôi phải biết ai đã làm, mà không để ai biết tôi đã vào kho, đã ra cổng sau, và tờ giấy ủy quyền giả trong phòng tôi."
]
Q["missionsText"] = ["Bỏ phiếu trúng người thật sự đã giết ba tôi (+3 điểm).", Q["missionsText"][1], "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."]

L = ch["NV2"]
L["story"] = L["story"][:4] + [
"20:30 tôi về phòng, viết dở một bức thư cho Khoa. 21:50 tôi xuống bếp tự pha một cốc trà gừng mật ong. Chú Tư đòi pha giúp, tôi gạt đi, quay lưng lại đổ gói bột hai viên thuốc ngủ đã nghiền sẵn vào cốc. 22:00 đi ngang phòng khách, tôi vo gói giấy ném vào sọt rác cạnh lò sưởi. Trong thư phòng, anh Thịnh nhấp vài ngụm rồi đặt cốc xuống, nhìn tôi: \"Ngày mai em sẽ biết anh biết những gì. Giờ thì để anh yên, lát anh còn xuống kho.\" 22:10 tôi ra về.",
"Kế hoạch của tôi đơn giản: đêm nào 22:30 anh Thịnh cũng xuống kho uống rượu, ít nhất nửa tiếng. Thư phòng sẽ trống. Tôi biết mã két. 22:32 tôi rón rén đi cầu thang phụ xuống. Thư phòng còn sáng đèn, không có ai. Tôi xoay 1986, cánh két mở. Ba phong bì: xanh, vàng, nâu. Tôi vừa rút được phong bì vàng nhét vào vạt áo dài thì nghe tiếng chân ngoài hành lang. Tôi đóng két, nấp sau tấm rèm dày cạnh cửa sổ.",
"Người bước vào là cô Diệp. Cô ta đi thẳng tới két, quỳ xuống, xoay mã: 1980, 1981, 1982... tay run như cầy sấy. Tôi nín thở sau rèm. Đến lượt thứ sáu thì cô ta khựng lại, quay về phía tấm rèm, rồi vội vã bỏ đi, lúc ấy khoảng 22:37. Con bé thư ký ngoan hiền đó muốn gì trong két của chồng tôi? 22:38 tôi lên lại bằng cầu thang phụ, giấu phong bì vàng vào đáy hộp phấn trong phòng. Tôi định đợi khuya sẽ đốt.",
"22:50 điện vụt tắt. 22:55 dưới nhà có tiếng đồ vỡ. 22:58 tôi cầm nến xuống phòng khách. Bác sĩ Hiền đã ngồi đó với cây đèn pin. Chú Tư bước vào, từ phía hành lang đông, nói lỡ tay làm vỡ cái bình trước cửa thư phòng, gõ cửa không thấy ông chủ trả lời. Tôi biết rõ thư phòng không có ai. Nhưng nếu tôi nói vậy, người ta sẽ hỏi sao tôi biết. Nên tôi nói: \"Anh Thịnh chắc ngủ rồi, đừng làm phiền anh ấy.\" 23:00 Quân và cô Diệp xuống. 23:05 tôi nhờ Quân ra nhà xe nổ máy phát. Chú Tư cũng nói đi tìm đèn bão trong kho. Từ 23:05 tôi ngồi cạnh bác sĩ Hiền bên lò sưởi.",
"23:25 tiếng chú Tư hét lên từ nhà kho. Khi tôi chạy tới, anh Thịnh nằm đó. Bác sĩ Hiền khám rồi nói: đột quỵ, rượu với thuốc ngủ. Ông nhìn thẳng vào tôi khi nói hai chữ thuốc ngủ. Cả nhà quay sang nhìn tôi. Cái cốc trà gừng của tôi vẫn nằm trên bàn thư phòng.",
"Tôi đã bỏ thuốc vào cốc trà của chồng, đã lấy trộm phong bì vàng, đã nói dối rằng anh ấy đang ngủ trong thư phòng. Nhưng tôi thề có trời, tôi không giết anh ấy. Hai viên thuốc ngủ không làm ai sùi bọt mép. Đêm nay tôi phải chứng minh điều đó, mà không để phong bì vàng dưới đáy hộp phấn bị lôi ra trước mặt mọi người."
]
L["missionsText"] = ["Bỏ phiếu trúng người thật sự đã giết chồng tôi (+3 điểm).",
 "Giấu chuyện tôi qua lại với anh Khoa. Phong bì vàng (báo cáo thám tử) tôi đã lấy khỏi két và giấu trong phòng mình, ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +2 điểm.",
 "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."]

H = ch["NV3"]; H.pop("culprit", None)
H["story"] = H["story"][:3] + [
"Năm 1989 ấy, chính tôi đứng bên chõng tre của Nguyễn Văn Bảy. Anh ta và sáu người cùng tổ phun thuốc trừ sâu Wofatox xong thì nôn thốc nôn tháo, mồ hôi vã ra như tắm, con ngươi co nhỏ như đầu kim, sùi bọt mép, co giật. Tôi biết đó là ngộ độc. Thịnh bảo tôi ghi \"sốt rét\". Tôi đã ghi. Cái hình ảnh ấy tôi không bao giờ quên được.",
"Trong bữa tối nay, Thịnh nói về \"những chuyện từ mười năm trước\" mà Quân phải được biết, rồi ghé tai tôi: \"Mười giờ mười lăm qua thư phòng.\" Từ 20:30 đến 21:30 tôi ngồi đánh cờ với Quân, thua nó hai ván vì không nhìn nổi bàn cờ. 21:30 tôi lên phòng.",
"22:15 tôi đi cầu thang phụ xuống thư phòng để không ai thấy. Thịnh nói anh ta bị ung thư gan, sống không quá nửa năm, sáng mai sẽ nói hết chuyện năm 1986 với Quân và luật sư. Tôi van xin. Ông bác sĩ sáu mươi mốt tuổi quỳ xuống van xin. Anh ta chỉ nói: \"Mười năm rồi, tôi không giữ nổi nữa.\" Cốc trà gừng trên bàn mới vơi vài ngụm, anh ta tỉnh táo, giọng sang sảng. 22:28 anh ta cầm tẩu thuốc đứng dậy: \"Đến giờ rượu của tôi rồi. Anh về đi.\" Anh ta đi về phía phòng khách, xuống bếp. Tôi lên cầu thang phụ, về phòng lúc 22:30. Đó là lần cuối tôi thấy anh ta còn sống, khỏe mạnh như một con bò mộng.",
"22:50 mất điện. 22:52 tôi cầm đèn pin xuống phòng khách bằng cầu thang chính. 22:55 có tiếng vỡ ở hành lang đông. 22:58 bà Lan cầm nến xuống, rồi Tư bước vào, nói làm vỡ bình, gõ cửa thư phòng không ai thưa. Bà Lan gạt đi: \"Anh Thịnh chắc ngủ rồi.\" Tôi thấy lạ, vì giờ này Thịnh phải đang ở kho, nhưng tôi không muốn ai biết tôi vừa ở cùng anh ta. 23:05 Tư nói vào kho tìm đèn bão. Tôi ngồi cạnh bà Lan đến 23:25 thì Tư hét lên.",
"Tôi quỳ xuống bên Thịnh trên nền gạch nhà kho, và tim tôi như ngừng đập. Con ngươi co nhỏ như đầu kim. Sùi bọt mép. Áo ướt đẫm mồ hôi trong cái kho lạnh như băng. Bãi nôn. Và cái mùi hắc như tỏi. Bảy năm qua, đêm nào tôi cũng thấy lại cảnh ấy. Tôi biết ngay đây là gì. Tôi ngửi chiếc bình sứ trên kệ: chỉ có mùi rượu sâm, thơm phức. Không khớp. Nhưng nếu tôi nói \"ngộ độc thuốc trừ sâu\", công an sẽ mổ xác, sẽ hỏi bác sĩ gia đình đã từng gặp loại ngộ độc này chưa, sẽ lật lại mọi tờ giấy tôi từng ký ở đồn điền này. Năm 1989. Rồi năm 1986. Nên tôi đứng dậy, nói to: \"Đột quỵ. Rượu với thuốc ngủ, ở tuổi anh ấy thì không qua khỏi.\" Và cả nhà quay sang nhìn bà Lan.",
"Trước mặt mọi người, câu chuyện của tôi phải là: \"21:30 tôi lên phòng đọc sách, không ra khỏi phòng cho đến khi mất điện. Thịnh chết vì đột quỵ.\" Tôi không giết Thịnh. Nhưng có người đã giết anh ta, bằng đúng thứ thuốc năm 1989, và tôi đang che cho kẻ đó bằng chính lời khám của mình. Đêm nay tôi phải tìm ra kẻ đó, mà không để phong bì xanh trong két bị mở ra trước mặt thằng Quân."
]
H["missionsText"] = ["Bỏ phiếu trúng người thật sự đã giết Thịnh (+3 điểm).",
 "Chuyện năm 1986 không bị lộ. Phong bì xanh vẫn nằm trong két sắt thư phòng, ở vòng điều tra 2 ai lục thư phòng là có thể rút được. Nếu đến hết ván chưa ai đưa nó ra cho cả bàn xem, tôi được +2 điểm.",
 "Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+1 điểm)."]

D = ch["NV4"]; D.pop("accomplice", None)
i = next(k for k, p in enumerate(D["story"]) if p.startswith("Tối nay trời lạnh"))
D["story"] = D["story"][:i] + [
"21:10, ông Thịnh gọi tôi vào thư phòng đọc cho tôi đánh máy tờ \"Việc sáng 25/12\". Có một dòng tôi nhớ nguyên: \"10:00 — Nói với Quân chuyện mẹ nó năm 1986. Bác sĩ Hiền phải có mặt.\" Khi ông mở két cất bản chính, tôi thấy bên trong có ba phong bì: xanh, vàng và nâu. Phong bì nâu ghi \"Cầu Đất 1989\". Tôi kịp nhìn ông xoay mã: 1, 9, 8, còn số cuối bị tay ông che mất. 21:40 ông cho tôi về.",
"Tám tháng nay tôi biết thói quen của ông: 22:30 xuống kho uống rượu, nửa tiếng sau mới lên. Đêm nay là đêm cuối trước khi luật sư mang phong bì nâu về Sài Gòn. 22:33 tôi sang cánh đông. Thư phòng còn sáng đèn, không có ai. Tôi quỳ trước két, thử từng số cuối: 1980, 1981, 1982... Đến lượt thứ sáu thì tôi nghe thấy tiếng thở. Ngay sau tấm rèm cạnh cửa sổ. Dưới mép rèm thò ra một vạt vải nhung đỏ đô. Cả nhà này chỉ có một người mặc áo dài nhung đỏ. 22:37 tôi bỏ chạy.",
"22:38 tôi vào bếp cho tay bớt run. Chú Tư ngồi cạnh bếp lò, ấm nước đang sôi, người phảng phất mùi rượu. Tôi xin nước nóng rồi ngồi lại. Khoảng 22:40, từ phía nhà kho sau lưng chú Tư vọng ra một tiếng loảng xoảng, rồi tiếng nôn khan, tiếng rên ư ử rất khẽ. Tôi đứng bật dậy. Chú Tư không quay đầu, chỉ nói: \"Chuột đấy cô. Kho để cả bao gạo, đêm nào chả thế. Ngồi xuống đi.\" Rồi một mùi hắc như tỏi thoảng ra. Tôi biết mùi ấy. Năm 1989, ba tôi đi làm về, quần áo ám đúng cái mùi ấy, rồi nôn, rồi co giật trên chõng tre. Tôi ngồi xuống. Tôi đã ngồi xuống. Tôi tự nhủ: không phải đâu, mình nhớ nhầm. Nhưng có một phần trong tôi biết ai đang ở trong kho giờ ấy, và phần ấy đã chọn ngồi yên.",
"22:45 cậu Quân vào từ cửa sau, ướt sũng, giày dính bùn, xin chú Tư đừng nói với ai. 22:47 tôi về phòng. 22:50 mất điện. 22:55 có tiếng đồ vỡ. 23:00 tôi cầm đèn pin xuống phòng khách. Chú Tư nói vừa làm vỡ bình, gõ cửa thư phòng không thấy ông chủ thưa. Bà Lan bảo ông chủ ngủ rồi. Hai người đó đều biết thư phòng không có ai. Từ 23:10 đến 23:20 tôi đi lấy thêm nến ở tủ chăn khăn đầu cầu thang phụ tầng hai.",
"23:25 chú Tư hét lên từ nhà kho. Tôi chạy tới. Ông Thịnh nằm nghiêng trên nền gạch, mắt mở trừng, con ngươi nhỏ như đầu kim, khóe miệng sùi bọt. Đúng như ba tôi. Bác sĩ Hiền nói: đột quỵ. Tôi suýt hét lên rằng ông nói dối. Nhưng một cô thư ký thì sao biết ngộ độc trông như thế nào? Câu hỏi tiếp theo sẽ là: cô là ai?",
"Tôi không giết ông ta. Bảy năm nay tôi mơ thấy ông ta chết, và đêm nay tôi đã ngồi cách ông ta một bức tường, nghe ông ta chết, mà không đứng dậy. Đêm nay tôi phải cầm được phong bì nâu, không để ai biết tôi là con gái của ai, và tìm ra kẻ đã dùng đúng thứ thuốc đã giết ba tôi."
]
D["missionsText"] = ["Bỏ phiếu trúng người thật sự đã giết ông Thịnh (+3 điểm).",
 "Lấy được phong bì màu nâu trong két sắt thư phòng (danh sách công nhân ngộ độc năm 1989 và giấy chứng tử của ba tôi), và cuối ván nó đang nằm trong tay tôi (+2 điểm).",
 "Giữ kín căn phòng của tôi: tấm ảnh ba tôi, giấy khai sinh và mẩu báo cũ ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa chúng ra cho cả bàn xem, tôi được +1 điểm."]

T = ch["NV5"]; T["culprit"] = True
T["story"] = T["story"][:3] + [
"Nếu chuyện này lộ ra, tôi thành thằng ăn cắp già trước mặt cậu Quân. Tôi sẽ đi tù, thằng Bin mới bảy tuổi không còn ai nuôi. Tôi đã hứa với con trai tôi trước khi nó nhắm mắt là sẽ nuôi thằng Bin nên người.",
"Ba mươi năm nay, chiều nào đúng 18:00 tôi cũng rót rượu sâm từ chum ra chiếc bình sứ nhỏ, đặt sẵn cùng chiếc chén trên kệ trong kho cho ông chủ. Kho ấy cũng là nơi tôi cất can thuốc trừ sâu Wofatox còn thừa từ năm 1989, sau cái đợt phun thuốc làm chết người. Chính tay tôi giặt quần áo cho mấy người công nhân ấy. Tôi biết thứ thuốc đó làm gì với con người.",
"Tối nay trong bữa ăn, ông chủ nói trước mặt mọi người: \"Tư, trước 11 giờ đêm nay mang cái bình Chu Đậu vào thư phòng.\" 21:00 tôi mang ấm trà vào thư phòng, ông nhìn tôi rất lâu: \"Trước 11 giờ mang bình vào đây. Rồi tao với mày nói chuyện. Tao biết hết rồi, Tư.\" Tôi về phòng, ngồi nhìn bức ảnh thằng Bin. Tôi nghĩ đến cái còng, đến trại giam, đến thằng Bin đứng khóc ở cổng. 21:40 tôi đeo đôi găng tay cao su, vào kho, lấy can Wofatox trên ngăn cao nhất, dùng cái phễu nhỏ rót vào bình rượu sâm của ông. Lắc đều. Đậy nút. Găng tay và phễu tôi nhét dưới gầm giường.",
"21:50 bà Lan xuống bếp tự pha trà gừng, không cho tôi đụng tay vào. Tôi thấy bà lấy từ túi áo ra một gói giấy nhỏ, quay lưng về phía tôi. 22:20 tôi nghe cửa sau bếp kẹt mở, có ai đó ra ngoài. 22:30 tôi ra bếp đun nước. Ông chủ cầm tẩu đi qua bếp vào kho như mọi đêm, chỉ nói một câu: \"Tư, 11 giờ, nhớ đấy.\" Cửa kho khép lại sau lưng ông.",
"22:38 cô Diệp vào xin nước nóng rồi ngồi lại, mặt cắt không còn hột máu. Khoảng 22:40, trong kho có tiếng chén rơi, tiếng nôn, tiếng rên. Cô Diệp đứng bật dậy. Tôi nói: \"Chuột đấy cô, ngồi xuống đi.\" Cô ngồi xuống. 22:45 cậu Quân vào cửa sau, ướt như chuột lột, xin tôi đừng nói với ai. Tôi gật đầu, như mọi lần. 22:47 cô Diệp về phòng, cậu Quân lên lầu.",
"22:48 tôi mở cửa kho. Ông chủ nằm nghiêng trên nền gạch, mắt mở trừng, thở khò khè. Ông nhìn thấy tôi, môi mấp máy: \"Tư... trong túi... tờ giấy...\". Tôi đứng ở cửa, không bước vào, không chạy đi gọi ai, cho tới khi ông im hẳn. 22:50 mất điện. Trong bóng tối, tôi làm việc mà tôi đã tính sẵn: lấy cái bình có thuốc, múc rượu từ chum rót đầy một chiếc bình sứ khác giống hệt, đặt lại chỗ cũ trên kệ, để ai ngửi cũng chỉ thấy rượu sâm. Chiếc chén ông đánh rơi thì lăn đâu mất trong bóng tối, tôi lần mãi không thấy. Tôi mang cái bình có thuốc ra bồn rửa trong bếp, đổ sạch, rửa kỹ, úp lên giá.",
"22:52 tôi thắp nến, lên hành lang đông, lấy cái bình trong tủ kính. 22:55, trước cửa thư phòng, tôi buông tay cho nó rơi. Tôi gõ cửa thật to: \"Ông ơi, con lỡ tay làm vỡ bình.\" Tôi biết trong đó không có ai. Tôi chỉ cần cả nhà nghe thấy, và tin rằng ông chủ đang ngủ trong thư phòng. 22:58 tôi về phòng khách. 23:05 tôi nói vào kho tìm đèn bão. Hai mươi phút một mình với xác ông chủ: tôi lau miệng can thuốc, đặt lên chỗ cũ, lần tìm chiếc chén mà vẫn không thấy. 23:25 tôi hét lên, như một người vừa tìm thấy chủ mình.",
"Trước mặt mọi người, câu chuyện của tôi phải là: \"22:00 đến 22:30 tôi ở trong phòng, 22:30 đến 22:47 ngồi trong bếp, không thấy ông chủ đi qua. 22:55 lỡ tay làm vỡ bình, gõ cửa không ai thưa. 23:05 vào kho tìm đèn bão, 23:25 thấy ông nằm khuất sau kệ.\" Bác sĩ Hiền nói đột quỵ, và cả nhà nhìn bà Lan. Trời giúp tôi. Nhưng tôi biết còn những kẽ hở: chiếc chén lăn đâu đó trong kho, cái bình vừa rửa trên giá bếp, can thuốc trên ngăn cao, đôi găng tay dưới gầm giường tôi, và tờ giấy gì đó trong túi áo ông chủ mà tôi đã không dám lục. Tôi đã giết ông chủ. Đêm nay không ai được biết, vì thằng Bin."
]
T["missionsText"] = ["Cuối ván, tôi không phải người bị cả bàn bỏ phiếu nhiều nhất (+5 điểm).",
 "Khi bỏ phiếu, đa số mọi người tin rằng ông chủ chết vì đột quỵ, như lời bác sĩ Hiền (+2 điểm).",
 "Giữ kín căn phòng của tôi: biên nhận bán bình, giấy ra viện của thằng Bin, đôi găng tay và cái phễu dưới gầm giường. Ở vòng điều tra 2 ai lục phòng tôi là có thể tìm thấy. Nếu đến hết ván chưa ai đưa chúng ra cho cả bàn xem, tôi được +1 điểm."]

# ================= THẺ MANH MỐI =================
B0 = {c["id"]: copy.deepcopy(c) for g in B["cards"].values() for c in g}
def C(id, loc, title, kind, text, gm, star=False): return {"id": id, "star": star, "loc": loc, "title": title, "kind": kind, "text": text, "gm": gm}
cards = {
"scene": [
 C("V1-01", "Nhà kho", "Thi thể", "Then chốt", "Ông Thịnh nằm nghiêng trên nền gạch nhà kho, cạnh kệ rượu, chiếc tẩu rơi bên tay. Mắt mở trừng, con ngươi co nhỏ như đầu kim. Khóe miệng sùi bọt, áo sơ mi ướt đẫm mồ hôi dù trong kho lạnh buốt. Cạnh đó là một bãi nôn. Không có vết thương nào ngoài một vết trầy nhỏ ở trán do ngã. Trong kho phảng phất mùi hắc như tỏi.",
   "Triệu chứng ngộ độc thuốc trừ sâu phospho hữu cơ (Wofatox), không phải đột quỵ. Hiền nói dối."),
 C("V1-02", "Nhà kho", "Kệ rượu", "Then chốt", "Trên kệ, cạnh chum rượu sâm lớn, là chiếc bình sứ nhỏ ông Thịnh vẫn uống mỗi tối. Bình gần đầy, nút đậy chặt, ngửi chỉ thấy mùi rượu sâm thơm. Lạ là quanh miệng chum còn một vệt rượu ướt và chiếc gáo múc vẫn nhỏ giọt, như vừa có người múc rượu chưa lâu, trong khi rượu được rót sẵn từ 18:00.",
   "Bình trên kệ đã bị thay bằng một bình rượu sạch, rót mới từ chum sau khi ông Thịnh uống."),
 C("V1-03", "Nhà kho", "Chiếc chén", "Then chốt", "Lăn khuất dưới gầm kệ, giữa mấy bao gạo: chiếc chén sứ nhỏ, đáy còn vài giọt rượu. Ngửi thấy mùi rượu sâm lẫn một mùi hắc như tỏi, giống mùi trong kho.",
   "Chén có độc, bình trên kệ không: thuốc độc nằm trong bình rượu ông đã uống, và bình đó đã bị tráo."),
],
"r1": [
 C("V1-04", "Thư phòng", "Thư phòng trống", "Nhiễu", "Thư phòng tối, đèn dầu chưa thắp. Ghế bành trống, giá tẩu trống. Trên bàn, cốc trà gừng mật ong còn khoảng ba phần tư, đáy có cặn bột trắng, mùi đắng của thuốc an thần, không có mùi hắc.",
   "Ông Thịnh rời thư phòng trước khi mất điện. Trà có thuốc ngủ của Lan, nhưng ông mới uống vài ngụm và thuốc ngủ không gây sùi bọt, co đồng tử."),
 B0["V1-06"],
 dict(B0["V1-08"], gm="Bình Chu Đậu là đồ giả. Trỏ về Tư. Tư đánh vỡ nó trước cửa thư phòng lúc 22:55."),
 B0["V1-15"],
 dict(B0["V1-10"], gm="Của Quân, đứng nhìn vào thư phòng lúc 22:38: thư phòng đã trống."),
 B0["V1-11"],
 C("V1-13", "Bếp", "Sổ công việc của chú Tư", "Hỗ trợ", "\"24/12. 18:00 lên dây đồng hồ thư phòng. 18:00 rót rượu sâm từ chum ra bình nhỏ, để sẵn chén trên kệ kho cho ông chủ (như mọi tối). 21:00 mang trà vào thư phòng.\"",
   "Tư là người rót rượu, biết rõ bình để đâu. Rượu rót lúc 18:00, vậy ai múc rượu từ chum sau đó (V1-02)?"),
 B0["V1-14"],
 C("V1-16", "Bếp", "Giá úp bát", "Then chốt", "Trên giá úp bát có một chiếc bình sứ nhỏ giống hệt bình rượu của ông Thịnh, vừa rửa, còn ướt sũng, trong khi bát đĩa bữa tối đã khô từ lâu. Lỗ thoát nước bồn rửa bốc lên mùi hắc như tỏi.",
   "Bình rượu có độc đã bị đổ đi và rửa ở đây. Tư ở bếp gần như cả tối.", star=True),
 C("V1-17", "Nhà kho", "Can thuốc trừ sâu", "Then chốt", "Trên ngăn cao nhất của kệ, sau mấy bao gạo: một can thuốc trừ sâu Wofatox, nhãn \"Đồn điền Thịnh Phát - 8/1989\". Lớp bụi dày trên thân can, nhưng nắp và miệng can bị lau sạch bong.",
   "Nguồn chất độc, cùng loại đã làm chết công nhân năm 1989. Mồi nghi Diệp (trả thù) và Hiền (biết rõ loại thuốc). Người lau can là người quen chỗ để đồ trong kho."),
 C("V1-18", "Nhà kho", "Tàn thuốc", "Nhiễu", "Trên bậu cửa nhà kho có một đầu lọc thuốc lá Jet, tàn thuốc rơi trên kệ ngay cạnh chỗ đặt bình rượu.",
   "Quân vào kho lúc 22:20, cầm bình rượu lên ngửi rồi đặt xuống. Mồi nghi Quân."),
 C("V1-19", "Phòng khách", "Sọt rác cạnh lò sưởi", "Hỗ trợ", "Trong sọt rác, dưới gói giấy thuốc, có mấy que diêm cháy dở và một mẩu nến. Trên thảm cạnh cửa thông sang hành lang đông có vệt sáp nến và vài mảnh gốm men lam nhỏ dính dưới đế giày ai đó mang vào.",
   "Mảnh bình vỡ được mang vào phòng khách từ hành lang đông: Tư đi từ chỗ vỡ bình về phòng khách lúc 22:58."),
],
"twist": [
 C("T-01", "Nhà kho", "Túi áo gi-lê", "Then chốt", "Khi đưa thi thể lên sofa, từ túi áo gi-lê của ông Thịnh rơi ra một tờ giấy gấp tư, chữ ông: \"Cho thằng Bin, cháu chú Tư, 5 cây vàng chữa bệnh. Đưa Tư tối 24. Chuyện cái bình bỏ qua.\"",
   "Ông Thịnh định đưa tờ giấy cho Tư lúc 23:00. Ông đã tha thứ. Tư không biết."),
 dict(B0["T-02"], gm="Giải thích vì sao ông muốn nói hết sự thật. Cũng là lý do Hiền dễ nói \"đột quỵ\"."),
 dict(B0["T-03"], gm="Tư được 5 cây vàng. Lan mất gần hết. Bất ngờ cho Diệp."),
],
"r2": [
 dict(B0["V2-01"], gm="D là \"Doctor\": Hiền ở thư phòng 22:15 đến 22:28. Mồi nghi Hiền."),
 C("V2-02", "Thư phòng", "Lọ thuốc giảm đau", "Nhiễu", "Trong ngăn kéo bàn: lọ thuốc giảm đau Morphin của Bệnh viện Chợ Rẫy, kê cho ông Thịnh, còn gần đầy.",
   "Ông Thịnh không chết vì quá liều thuốc giảm đau."),
 C("V2-04", "Thư phòng", "Phong bì nâu", "Động cơ", "Trong két (mã 1986). Ghi \"Cầu Đất 1989\". Danh sách 7 công nhân ngộ độc thuốc Wofatox sau đợt phun tháng 8/1989, một người chết: Nguyễn Văn Bảy. Kèm bản sao giấy chứng tử ghi \"sốt rét\", chữ ký: BS Đỗ Văn Hiền.",
   "Nối Hiền với loại thuốc này: Hiền biết rõ triệu chứng, nên chữ \"đột quỵ\" là cố ý."),
 C("V2-14", "Thư phòng", "Phong bì xanh", "Động cơ", "Trong két. Ghi \"1986\". Giấy tờ viết tay của ông Thịnh: đêm 14/3/1986 bác sĩ Hiền say rượu, tiêm cho bà Ngân liều thuốc gấp mười, rồi ký giấy chứng tử ghi nhồi máu cơ tim.",
   "Bí mật của Hiền."),
 dict(B0["V2-05"], text="Dưới gầm giường: đôi giày da cỡ 42 ướt sũng, đế bám bùn đỏ. Áo khoác dạ nâu treo trên ghế, ướt sũng, túi áo còn bao thuốc Jet.", gm="Quân ra vườn đêm nay."),
 B0["V2-06"],
 C("V2-03", "Phòng Lan", "Hộp phấn", "Động cơ", "Dưới đáy hộp phấn: phong bì vàng lấy từ két, bên trong là báo cáo thám tử: bà Lan thường xuyên gặp anh Khoa, nhạc công ở Sài Gòn; ba năm qua chuyển cho anh ta khoảng 40 cây vàng.",
   "Lan đã mở két (22:32) và lấy phong bì của mình. Bí mật của Lan, không liên quan cái chết."),
 dict(B0["V2-07"], gm="1 viên đêm qua, 2 viên tối nay. Thuốc ngủ không gây sùi bọt."),
 C("V2-08", "Phòng Hiền", "Sách y khoa", "Hỗ trợ", "Trên bàn, cuốn sách y khoa mở ở trang \"Ngộ độc phospho hữu cơ\": đồng tử co nhỏ, vã mồ hôi, sùi bọt, nôn, mùi tỏi. Dòng chữ được gạch chân bằng bút chì, nét run. Cạnh đó là lá thư viết dở: \"Quân, chú có lỗi với mẹ con...\"",
   "Hiền biết đây là ngộ độc và đã nói dối. Mồi nghi Hiền."),
 C("V2-10", "Phòng Diệp", "Ảnh và giấy tờ", "Động cơ", "Ảnh một người đàn ông mặc áo công nhân Thịnh Phát, mặt sau ghi \"Ba — Cầu Đất 1988\". Giấy khai sinh: Nguyễn Ngọc Diệp, cha Nguyễn Văn Bảy. Sổ tay ghi \"1 9 8 ?\", các số 0 đến 5 bị gạch. Một mẩu báo cũ năm 1989 về \"công nhân đồn điền ngã bệnh\", chữ \"thuốc phun\" được khoanh tròn.",
   "Diệp là con ông Bảy, có lý do trả thù bằng chính loại thuốc ấy. Mồi nghi Diệp."),
 C("V2-11", "Phòng Tư", "Dưới gầm giường", "Then chốt", "Biên nhận viết tay: \"Nhận bình men lam Chu Đậu, 18 cây vàng, 6/1994\", kèm giấy ra viện của bé Mai Văn Bin, mổ tim tháng 7/1994. Dưới gầm giường: một đôi găng tay cao su và cái phễu nhỏ, đầu ngón găng còn mùi hắc như tỏi.",
   "Bí mật bình Chu Đậu của Tư, và dụng cụ rót thuốc độc.", star=True),
],
}

# ================= LỜI DẪN =================
ex = vip_extra(); N = ex["narration"]
def say(key, text, mood=None):
    for ls in N.values():
        for l in ls:
            if l.get("audio") == key:
                l["say"] = text; l["audio"] = "VIP-" + key
                if mood: l["mood"] = mood
                return
    raise KeyError(key)
say("intro-13", "Mười một giờ hai mươi lăm. Tiếng chú Tư thất thanh vọng lên từ nhà kho sau bếp.", "shock")
say("intro-14", "Ông Thịnh nằm gục trên nền gạch nhà kho, cạnh kệ rượu.")
say("intro-15", "Bác sĩ Hiền khám dưới ánh nến, rồi nói: đột quỵ. Rượu với thuốc ngủ, ở tuổi ông, không qua khỏi.")
say("search1-0", "Bác sĩ Hiền nói ông Thịnh chết vì đột quỵ. Có ai tin không?")
say("search1-2", "Thi thể. Kệ rượu. Và chiếc chén lăn dưới gầm kệ. Thẻ hiện trường đã được mở cho cả bàn.")
say("search1-1", "Công an sẽ tới khi trời sáng. Trước đó, các người có thể khám xét căn nhà. Ba điều đầu tiên, ai bước vào nhà kho cũng thấy.")
say("search1-3", "Mỗi người được lục soát hai lần, ở nhà kho, thư phòng, hành lang đông, ngoài vườn, phòng khách hoặc nhà bếp.")
say("search2-0", "Gần một giờ sáng. Mọi người quyết định đưa thi thể ông Thịnh lên sofa cho tử tế.")
say("search2-1", "Và khi đó, từ túi áo ông, có một thứ rơi ra.")
say("search2-2", "Ba thẻ mới đã được mở cho cả bàn: thứ rơi ra từ túi áo, lá thư bệnh viện, và bản nháp di chúc trong ngăn kéo thư phòng.")
for l in N["intro"]:
    if l.get("sfx") == "chime1": l.pop("sfx")

ballot = copy.deepcopy(B["ballot"]); ballot["culprit"]["answer"] = "NV5"
ballot["time"] = {"label": "Ông Thịnh chết vì gì?", "short": "Nguyên nhân", "options": [
 {"id": "stroke", "text": "Đột quỵ vì rượu và thuốc ngủ"}, {"id": "tea", "text": "Thuốc ngủ trong cốc trà gừng"},
 {"id": "wine", "text": "Thuốc trừ sâu trong bình rượu sâm"}, {"id": "morphine", "text": "Quá liều thuốc giảm đau"}],
 "answer": "wine", "scoreText": "Đúng nguyên nhân (thuốc trừ sâu trong rượu sâm)"}
ballot["motive"]["options"] = [{"id": "m1986", "text": "Che giấu cái chết của bà Ngân năm 1986"}, {"id": "vase", "text": "Che giấu chuyện bán trộm bình Chu Đậu"},
 {"id": "m1989", "text": "Trả thù cho cái chết của công nhân năm 1989"}, {"id": "affair", "text": "Ngăn bí mật ngoại tình và tiền bạc bị lộ"}]
ballot["motive"]["answer"] = "vase"
sc = copy.deepcopy(B["scoring"]); M = sc["missions"]
M["NV1"] = [{"type": "cardHidden", "card": "V2-06", "pts": 2, "text": "Giữ kín được giấy ủy quyền bán đất giả chữ ký"}, {"type": "notTopVoted", "who": "NV1", "pts": 1, "text": "Quân không bị nhiều phiếu nhất"}]
M["NV2"] = [{"type": "cardHidden", "card": "V2-03", "pts": 2, "text": "Giữ kín được phong bì vàng trong hộp phấn"}, {"type": "notTopVoted", "who": "NV2", "pts": 1, "text": "Bà Lan không bị nhiều phiếu nhất"}]
M["NV3"] = [{"type": "cardHidden", "card": "V2-14", "pts": 2, "text": "Giữ kín được phong bì xanh chuyện năm 1986"}, {"type": "notTopVoted", "who": "NV3", "pts": 1, "text": "Bác sĩ Hiền không bị nhiều phiếu nhất"}]
M["NV4"] = [{"type": "holdsCard", "card": "V2-04", "pts": 2, "text": "Cuối ván đang giữ phong bì nâu"}, {"type": "cardHidden", "card": "V2-10", "pts": 1, "text": "Giữ kín được ảnh ba, giấy khai sinh và mẩu báo"}]
M["NV5"] = [{"type": "notTopVoted", "who": "NV5", "pts": 5, "text": "Chú Tư không bị nhiều phiếu nhất"}, {"type": "majority", "q": "time", "value": "stroke", "pts": 2, "text": "Đa số tin ông Thịnh chết vì đột quỵ"}, {"type": "cardHidden", "card": "V2-11", "pts": 1, "text": "Giữ kín được biên nhận, găng tay và phễu"}]

solution = {
"summary": "Hung thủ là chú Mai Văn Tư. Ông Thịnh không đột quỵ: ông chết vì thuốc trừ sâu Wofatox mà Tư rót vào bình rượu sâm ông uống mỗi tối ở nhà kho. Ông uống lúc 22:30, gục khoảng 22:40, chết trước 22:50. Tư tráo bình, rửa bình độc, rồi đánh vỡ bình Chu Đậu và gõ cửa thư phòng để cả nhà tin ông chủ đang ngủ trên đó.",
"chain": [
 ["Không phải đột quỵ", "Con ngươi co như đầu kim, sùi bọt, vã mồ hôi, nôn, mùi hắc như tỏi (V1-01): ngộ độc thuốc trừ sâu. Hiền biết rõ triệu chứng này từ năm 1989 (V2-04, V2-08) nên chữ \"đột quỵ\" là cố ý nói dối. Thuốc ngủ của Lan không gây ra những dấu hiệu ấy (V1-04, V2-07)."],
 ["Độc ở đâu", "Chén dưới gầm kệ có mùi hắc (V1-03), còn bình trên kệ chỉ có rượu sạch, rót mới từ chum (V1-02) dù rượu được rót sẵn từ 18:00 (V1-13). Bình độc đã bị tráo, rồi rửa ở bếp: bình còn ướt trên giá, lỗ thoát nước bốc mùi hắc (V1-16). Can Wofatox trong kho bị lau sạch nắp (V1-17)."],
 ["Khi nào", "22:28 ông Thịnh còn khỏe, cầm tẩu đi xuống kho (lời Hiền). 22:38 thư phòng đã trống (lời Quân, Diệp, Lan). 22:40 đến 22:44 có tiếng chén rơi, tiếng nôn, tiếng rên trong kho (lời Diệp, Quân). Ông chết trong kho trước 22:50, không phải trong thư phòng."],
 ["Ai nói dối về thư phòng", "22:55 Tư gõ cửa thư phòng và nói ông chủ không thưa, Lan nói ông đang ngủ: cả hai đều biết thư phòng trống. Lan giấu vì vừa lấy trộm phong bì vàng (V2-03). Tư giấu vì cần mọi người tin ông chủ còn sống trên thư phòng."],
 ["Xác nhận Tư", "Tư rót rượu mỗi chiều và biết rõ kho (V1-13). Lúc Diệp nghe tiếng nôn trong kho, Tư nói \"chuột đấy\" và giữ cô ngồi yên (lời Diệp). Tư ở bếp một mình từ 22:47, ở kho một mình từ 23:05 đến 23:25 và là người \"tìm thấy\" xác. Hai tay Tư ướt, người nồng mùi rượu (lời Quân). Găng tay và phễu còn mùi hắc dưới gầm giường Tư (V2-11)."],
 ["Loại trừ", "Quân có vào kho lúc 22:20 (V1-18) nhưng chỉ ngửi rồi đặt bình xuống; nếu Quân bỏ độc thì bình độc đã không bị tráo sau khi ông chết, lúc Quân ở trên lầu và ở nhà xe. Diệp ngồi cùng Tư suốt lúc ông hấp hối. Hiền ở trên lầu từ 22:30. Lan ở trên lầu từ 22:38 với phong bì vàng."],
 ["Động cơ", "Bình Chu Đậu là đồ giả Bát Tràng (V1-08, V1-15), biên nhận bán bình (V2-11), \"11:00 Tư: chuyện cái bình\" (V1-06). Bi kịch: tờ giấy trong túi áo ông Thịnh để lại 5 cây vàng cho thằng Bin, và \"chuyện cái bình bỏ qua\" (T-01, T-03)."]
],
"epilogue": [
 {"who": "NV2", "say": "Bà Lan. Người tình ở Sài Gòn, bốn mươi cây vàng, và một gói thuốc ngủ trong cốc trà gừng. Đêm ấy bà mở được két, lấy được phong bì vàng, rồi nói dối rằng chồng mình đang ngủ trên thư phòng. Lời nói dối ấy đã che cho kẻ giết người thêm nửa tiếng."},
 {"who": "NV1", "say": "Quân. Nợ cờ bạc, một chữ ký giả, và một cuộc hẹn dưới mưa ở cổng sau. Mười giờ bốn mươi hai, anh đứng cách cha một bức tường, nghe ông nôn, và nghĩ: ông già say rồi."},
 {"who": "NV4", "say": "Cô Diệp. Con gái người công nhân chết năm 1989. Cô nhận ra mùi thuốc ấy, mùi trên áo ba cô ngày cuối cùng. Và cô đã ngồi xuống. Bản di chúc mới để lại cho cô một phần ba tài sản. Để chuộc lỗi."},
 {"who": "NV3", "say": "Bác sĩ Hiền. Năm 1986, ông ký giấy cho bà Ngân. Năm 1989, ông ký chữ sốt rét. Đêm Giáng sinh năm 1996, ông nhìn con ngươi nhỏ như đầu kim, ngửi mùi tỏi hắc, và nói: đột quỵ. Lần thứ ba, ông che cho thứ thuốc ấy."},
 {"who": "NV5", "say": "Và chú Tư. Ba mươi năm, chiều nào chú cũng rót cho ông chủ một bình rượu sâm. Đêm ấy chú rót thêm thứ thuốc đã giết người năm 1989. Chú đứng ở cửa kho nghe ông chủ gọi tên mình, nói về tờ giấy trong túi, và không bước vào. Tờ giấy ấy để lại năm cây vàng cho thằng Bin. Chuyện cái bình, ông chủ đã bỏ qua.", "mood": "slow"}
],
"debrief": ["Ai đã tin chữ đột quỵ, và vì sao?", "Bốn người nghe hoặc ngửi thấy điều bất thường đêm ấy. Ai đã nói ra?"]
}

ex["narration"] = N
save("VIP", dict(ex, **{"rooms": ["HSVIP1", "HSVIP2", "HSVIP3", "HSVIP4"], "intro": intro,
  "hints": ["Bác sĩ Hiền nói đột quỵ. Đột quỵ có làm con ngươi co lại và sùi bọt mép không?", "Chiếc chén và chiếc bình trên kệ có cùng một mùi không?"],
  "locations": {"r1": ["Nhà kho", "Thư phòng", "Hành lang đông", "Vườn", "Phòng khách", "Bếp"], "r2": ["Thư phòng", "Phòng Quân", "Phòng Lan", "Phòng Hiền", "Phòng Diệp", "Phòng Tư"]},
  "mapDetailCard": "V2-08",
  "imgOwn": ["V1-01", "V1-02", "V1-03", "V1-04", "V1-13", "V1-16", "V1-17", "V1-18", "V1-19", "T-01", "V2-02", "V2-03", "V2-04", "V2-05", "V2-08", "V2-10", "V2-11", "V2-14"],
  "characters": [ch[k] for k in ["NV1","NV2","NV3","NV4","NV5"]], "cards": cards, "ballot": ballot, "scoring": sc, "solution": solution}))
