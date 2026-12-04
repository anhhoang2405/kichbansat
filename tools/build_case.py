# Sinh cases/hoa-su.js từ phần đã bóc tách của tài liệu vụ án + phần viết thêm cho web.
import json, sys
P = json.load(open(sys.argv[1]))
OUT = sys.argv[2]

chars = [
  dict(id="NV1", name="Lương Minh Quân", short="Quân", age=35, gender="nam", role="Con trai duy nhất của ông Thịnh",
       look="Áo khoác dạ nâu", room="Phòng Quân", color="#b9894f"),
  dict(id="NV2", name="Hà Thu Lan", short="Bà Lan", age=42, gender="nữ", role="Vợ kế, cưới năm 1988",
       look="Áo dài nhung đỏ đô", room="Phòng Lan", color="#a8323e"),
  dict(id="NV3", name="Đỗ Văn Hiền", short="Bác sĩ Hiền", age=61, gender="nam", role="Bạn thân, bác sĩ riêng của gia đình 25 năm",
       look="Áo len cardigan màu kem", room="Phòng Hiền", color="#cfc3a3"),
  dict(id="NV4", name="Tô Ngọc Diệp", short="Cô Diệp", age=28, gender="nữ", role="Thư ký riêng, mới làm 8 tháng",
       look="Sơ mi xanh", room="Phòng Diệp", color="#4f7fa8"),
  dict(id="NV5", name="Mai Văn Tư", short="Chú Tư", age=58, gender="nam", role="Quản gia, làm cho nhà họ Lương 32 năm",
       look="Áo đen quản gia", room="Phòng Tư", color="#6f7a68"),
]
for c in chars:
    s = P["scripts"][c["id"]]
    c["story"] = s["story"]
    c["missionsText"] = s["missions"]
chars[2]["culprit"] = True

def strip(cards):
    return [dict(id=c["id"], star=c["star"], loc=c["loc"], title=c["title"], text=c["text"], kind=c["kind"], gm=c["gm"]) for c in cards]

case = dict(
  id="hoa-su",
  title="Đêm cuối ở biệt thự Hoa Sứ",
  tagline="Đà Lạt, đêm Giáng sinh 1996. Mất điện, đứt dây điện thoại, đèo bị cây đổ chắn. Một xác chết trong thư phòng.",
  players=5, minutes=150, difficulty="Trung bình",
  rules=[
    "Mỗi người chỉ thấy kịch bản của mình. Bạn được nói dối, trừ một điều: không được bịa nội dung một thẻ manh mối đã công khai.",
    "Ai không phải hung thủ thì kịch bản nói rõ điều đó. Hung thủ cũng được báo trong kịch bản.",
    "Thẻ bạn rút được là của bạn: tự quyết công khai cho cả bàn, giữ kín, hoặc trao cho người khác.",
    "Quản trò là máy: tự đọc lời dẫn, đếm giờ, mở vòng, phát thẻ và tính điểm. Khi mọi người bấm 'Sẵn sàng', vòng sẽ kết thúc sớm.",
  ],
  intro=P["intro"],
  characters=chars,
  locations={
    "r1": ["Thư phòng", "Hành lang đông", "Vườn", "Phòng khách", "Bếp"],
    "r2": ["Thư phòng", "Phòng Quân", "Phòng Lan", "Phòng Hiền", "Phòng Diệp", "Phòng Tư", "Hành lang tầng 2"],
  },
  roomOwner={"Phòng Quân": "NV1", "Phòng Lan": "NV2", "Phòng Hiền": "NV3", "Phòng Diệp": "NV4", "Phòng Tư": "NV5"},
  cards=dict(scene=strip(P["scene"]), r1=strip(P["r1"]), twist=strip(P["twist"]), r2=strip(P["r2"])),
  # ---- tiến trình do quản trò máy điều khiển ----
  phases=[
    dict(key="intro", name="Mở màn", minutes=6, ambience="storm", scene="Biệt thự Hoa Sứ, 23:30",
         narrate="intro", help="Nghe quản trò kể lại đêm hôm ấy. Đọc kỹ luật chơi bên dưới."),
    dict(key="read", name="Đọc kịch bản", minutes=20, ambience="clock", scene="Mỗi người một góc tối",
         narrate="read", showScript=True, help="Đọc kỹ kịch bản riêng của bạn. Không nói chuyện. Ghi lại các mốc giờ vào sổ tay."),
    dict(key="intros", name="Tự giới thiệu và lời khai", minutes=15, ambience="fire", scene="Phòng khách, bên lò sưởi",
         narrate="intros", spotlight=dict(seconds=120, startAtRemaining=None, label="Lời khai"),
         help="Lần lượt từng người tự giới thiệu và khai mình ở đâu từ 20:30 đến 23:30. Khi đến lượt, bấm 'Tôi nói xong' để chuyển người."),
    dict(key="search1", name="Điều tra vòng 1", minutes=20, ambience="storm", scene="Tầng một, dưới ánh nến",
         narrate="search1", reveal="scene", search=dict(round="r1", perPlayer=2, ownRoom=True),
         help="Mỗi người được 2 lượt lục soát. Chọn một địa điểm để rút thẻ trên cùng."),
    dict(key="talk1", name="Thảo luận 1", minutes=25, ambience="fire", scene="Phòng khách",
         narrate="talk1", help="Thảo luận tự do. Bạn có thể nhắn riêng cho một người."),
    dict(key="search2", name="Điều tra vòng 2", minutes=20, ambience="storm", scene="Gần 1 giờ sáng",
         narrate="search2", reveal="twist", search=dict(round="r2", perPlayer=2, ownRoom=False), revealStarsAtEnd=True,
         help="Các phòng riêng và hành lang tầng 2 đã mở. Mỗi người 2 lượt, không được lục phòng của chính mình."),
    dict(key="talk2", name="Thảo luận 2 và kết luận", minutes=25, ambience="clock", scene="Trời sắp sáng",
         narrate="talk2", hints=True, spotlight=dict(seconds=60, startAtRemaining=300, label="Kết luận"),
         help="Thảo luận. Khi còn 5 phút, mỗi người có 1 phút trình bày kết luận. Có thể bấm 'Xin gợi ý' (cần quá nửa bàn đồng ý)."),
    dict(key="vote", name="Bỏ phiếu", minutes=5, ambience="heart", scene="Bỏ phiếu kín",
         narrate="vote", vote=True, help="Điền phiếu kín. Kết quả chỉ mở khi mọi người đã nộp hoặc hết giờ."),
    dict(key="reveal", name="Công bố và phục bàn", minutes=0, ambience="dawn", scene="Bình minh",
         narrate="reveal", final=True, help="Đáp án, điểm số và câu chuyện thật."),
  ],
  # ---- lời dẫn: mỗi dòng có thể kèm hiệu ứng âm thanh (sfx) và hình (vfx) ----
  narration={
    "intro": [
      dict(sfx="thunder", vfx="lightning", pause=1.2),
      dict(say="Đà Lạt. Đêm Giáng sinh, hai mươi bốn tháng mười hai, năm một nghìn chín trăm chín mươi sáu."),
      dict(say="Bảy giờ tối, năm người ngồi vào bàn ăn cùng ông Lương Bá Thịnh, chủ đồn điền trà Thịnh Phát, trong biệt thự Hoa Sứ."),
      dict(sfx="glass", say="Giữa bữa, ông gõ ly, và nói ba điều."),
      dict(voice="old", say="Chín giờ sáng mai, luật sư Phạm từ Sài Gòn lên. Tôi sẽ lập di chúc mới."),
      dict(voice="old", say="Trong nhà này, có người đã phản bội tôi. Có những chuyện từ mười năm trước. Quân, con cũng phải được biết. Sáng mai, mọi chuyện sẽ được nói ra."),
      dict(voice="old", say="Tư. Trước mười một giờ đêm nay, mang cái bình Chu Đậu ở tủ kính hành lang vào thư phòng."),
      dict(say="Bữa ăn kết thúc trong im lặng. Ông Thịnh vào thư phòng, như mọi tối."),
      dict(sfx="rainUp", say="Mười giờ mười lăm, mưa trái mùa đổ xuống. Gió rít qua rặng thông."),
      dict(sfx="thunder", vfx="lightning", say="Mười giờ năm mươi, một cây thông đổ đè đường dây."),
      dict(sfx="powerDown", vfx="blackout", say="Cả biệt thự chìm vào bóng tối. Điện thoại bàn câm lặng."),
      dict(sfx="shatter", say="Mười giờ năm mươi lăm, dưới nhà vang lên một tiếng đồ vỡ."),
      dict(pause=1.5),
      dict(sfx="scream", vfx="flash", say="Mười một giờ ba mươi. Cô Diệp hét lên."),
      dict(say="Ông Thịnh nằm sấp trên sàn thư phòng, trước chiếc két sắt mở hé."),
      dict(sfx="chime1", say="Chiếc đồng hồ quả lắc trong thư phòng dừng ở mười một giờ mười lăm. Bác sĩ Hiền khám dưới ánh nến, và nói: ông chết khoảng mười lăm đến hai mươi phút trước. Người còn ấm."),
      dict(say="Cây đổ chắn đèo. Công an chỉ lên được khi trời sáng. Trước bình minh, các người phải tìm ra ai đã ra tay."),
      dict(pause=0.8),
      dict(say="Và kẻ đó... đang ngồi cùng các người."),
    ],
    "read": [
      dict(sfx="clockStrike", say="Mỗi người hãy tìm một góc khuất, mở kịch bản của mình ra. Đọc một mình. Không ai được nói chuyện."),
      dict(say="Hãy nhớ: bạn được phép nói dối. Nhưng không bao giờ được bịa nội dung một manh mối đã công khai."),
    ],
    "intros": [
      dict(sfx="fireCrackle", say="Mọi người tụ lại bên lò sưởi. Ngọn nến chập chờn. Lần lượt từng người, hãy nói mình là ai, và từ tám giờ rưỡi tới mười một giờ rưỡi, mình đã ở đâu."),
    ],
    "search1": [
      dict(sfx="thunder", vfx="lightning", say="Theo lời bác sĩ Hiền, ông Thịnh chết lúc mười một giờ mười lăm."),
      dict(say="Công an sẽ tới khi trời sáng. Trước đó, các người có thể khám xét căn nhà. Ba điều đầu tiên, ai bước vào thư phòng cũng thấy."),
      dict(sfx="paper", say="Thi thể. Chiếc đồng hồ quả lắc. Và ngọn đèn dầu trên bàn. Thẻ hiện trường đã được mở cho cả bàn."),
      dict(say="Mỗi người được lục soát hai lần, ở thư phòng, hành lang đông, ngoài vườn, phòng khách hoặc nhà bếp."),
    ],
    "talk1": [
      dict(sfx="clockStrike", say="Hết giờ khám xét. Hãy ngồi lại với nhau. Ai đang nói thật, ai đang che giấu điều gì?"),
    ],
    "search2": [
      dict(sfx="wind", say="Gần một giờ sáng. Mọi người quyết định lật thi thể, để đặt ông lên sofa cho tử tế."),
      dict(sfx="sting", vfx="flash", say="Và khi đó, dưới ngực ông Thịnh, có một thứ rơi ra."),
      dict(sfx="paper", say="Ba thẻ mới đã được mở cho cả bàn: thứ dưới ngực nạn nhân, lá thư trong túi áo, và bản nháp di chúc trong ngăn kéo."),
      dict(sfx="doorCreak", say="Các phòng riêng trên tầng hai giờ đã mở. Mỗi người hai lượt. Không ai được lục phòng của chính mình."),
    ],
    "talk2": [
      dict(sfx="clockStrike", say="Trời sắp sáng. Đây là lần thảo luận cuối cùng. Khi còn năm phút, mỗi người sẽ có một phút để nói ra kết luận của mình."),
    ],
    "vote": [
      dict(sfx="heartbeat", say="Đến lúc bỏ phiếu. Mỗi người một lá phiếu kín. Ai đã giết ông Lương Bá Thịnh?"),
    ],
    "reveal": [
      dict(sfx="dawn", say="Trời đã sáng. Tiếng xe công an vọng lên từ con đèo."),
    ],
  },
  hints=[
    "Đồng hồ dừng vì bị chèn giấy. Ai được lợi nếu mọi người tin giờ chết là 23:15?",
    "Có ai nghe chuông 11 giờ không?",
  ],
  # ---- phiếu bầu và tính điểm ----
  ballot=dict(
    culprit=dict(label="Ai là hung thủ?", answer="NV3"),
    time=dict(label="Ông Thịnh chết trước hay sau lúc mất điện 22:50?",
              options=[dict(id="before", text="Trước 22:50"), dict(id="after", text="Sau 22:50")], answer="before"),
    motive=dict(label="Động cơ của hung thủ là gì?", options=[
      dict(id="m1986", text="Che giấu cái chết của bà Ngân năm 1986"),
      dict(id="money", text="Giành tài sản trước khi di chúc mới được lập"),
      dict(id="m1989", text="Trả thù cho cái chết của công nhân năm 1989"),
      dict(id="affair", text="Ngăn bí mật ngoại tình và tiền bạc bị lộ"),
    ], answer="m1986"),
  ),
  scoring=dict(
    innocent=dict(culprit=3, time=1, motive=1),
    missions={
      "NV1": [dict(type="cardHidden", card="V2-06", pts=2, text="Thẻ V2-06 (giấy ủy quyền) không bị công khai"),
              dict(type="notTopVoted", who="NV1", pts=1, text="Quân không bị nhiều phiếu nhất")],
      "NV2": [dict(type="cardHidden", card="V2-03", pts=2, text="Thẻ V2-03 (báo cáo thám tử) không bị công khai"),
              dict(type="notTopVoted", who="NV2", pts=1, text="Bà Lan không bị nhiều phiếu nhất")],
      "NV3": [dict(type="notTopVoted", who="NV3", pts=5, text="Bác sĩ Hiền không bị nhiều phiếu nhất"),
              dict(type="majority", q="time", value="after", pts=2, text="Đa số tin ông Thịnh chết sau 22:50"),
              dict(type="cardHidden", card="V2-08", pts=1, text="Thẻ V2-08 (tro lò sưởi) không bị công khai")],
      "NV4": [dict(type="holdsCard", card="V2-04", pts=2, text="Cuối game đang giữ thẻ V2-04 (phong bì nâu)"),
              dict(type="cardHidden", card="V2-10", pts=1, text="Thẻ V2-10 (danh tính thật) không bị công khai")],
      "NV5": [dict(type="cardHidden", card="V2-11", pts=2, text="Thẻ V2-11 (biên nhận bán bình) không bị công khai"),
              dict(type="notTopVoted", who="NV1", pts=1, text="Cậu Quân không bị nhiều phiếu nhất")],
    },
  ),
  solution=dict(
    summary="Hung thủ là bác sĩ Đỗ Văn Hiền. Ông đánh chết ông Thịnh lúc khoảng 22:40, không phải 23:15, rồi chỉnh đồng hồ quả lắc để tạo giờ chết giả vào lúc mình đang ngồi cạnh bà Lan, nhằm chôn vùi chuyện ông say rượu tiêm nhầm thuốc làm chết bà Ngân năm 1986.",
    chain=[
      ["Giờ 23:15 là giả", "Quả lắc bị chèn giấy, đồng hồ không đổ (V1-02). Đồng hồ chạy đúng và đánh chuông mỗi giờ (V1-13), nhưng lúc 23:00 cả nhà ngồi ở phòng khách mà không ai nghe chuông. Vậy đồng hồ đã dừng trước 23:00."],
      ["Ai được lợi từ giờ giả", "Chỉ Lan và Hiền có chứng cớ ngoại phạm chắc chắn lúc 23:15. Hiền còn nói to giờ hai lần và là người tuyên bố giờ chết khớp với đồng hồ."],
      ["Giờ chết thật 22:37 đến 22:50", "22:37 ông Thịnh còn nói (lời Diệp). Khoảng 22:40 có người đứng sau lưng ông (lời Quân). Đèn dầu chưa thắp (V1-03), 22:55 khe cửa tối và không ai trả lời (lời Tư). Cốc trà còn ba phần tư (V1-04) nên ông không ngủ vì thuốc."],
      ["Loại trừ", "Diệp và Tư ở cùng nhau trong bếp 22:38 đến 22:47. Quân ở ngoài vườn, cửa sổ cài trong (V1-07), và Quân thuận tay trái (V2-05) trong khi vết thương do người thuận tay phải (V1-01). Giọng đàn ông, áo sáng màu: loại Lan. Còn lại Hiền."],
      ["Xác nhận Hiền", "Cúc áo len màu kem trong tay nạn nhân (T-01, V2-09). Hiền đã thay áo. Vết máu trên cầu thang phụ (V1-09) và tiếng bước chân 22:25, 22:50 trước phòng Lan (V2-12). Sổ tay ghi hẹn '22h30 — H' (V2-01)."],
      ["Động cơ", "Tro phong bì xanh về chuyện bà Ngân 1986 trong lò sưởi phòng Hiền (V2-08). Ông Thịnh sắp chết vì ung thư và định nói hết vào 10:00 sáng mai (T-02, V1-06)."],
    ],
    epilogue=[
      dict(who="NV5", say="Chú Tư. Ba mươi hai năm trung thành, một lần trộm. Chú bán chiếc bình Chu Đậu để cứu đứa cháu bị bệnh tim, rồi đập vỡ chiếc bình giả lúc mười giờ năm mươi lăm. Nhưng trong bản di chúc mới, ông Thịnh để lại năm cây vàng, cho thằng Bin chữa bệnh. Ông chủ đã biết. Và đã tha thứ."),
      dict(who="NV2", say="Bà Lan. Người tình ở Sài Gòn, bốn mươi cây vàng, và một gói thuốc ngủ trong cốc trà gừng. Bà chỉ muốn chồng ngủ say để lấy lại phong bì vàng. Nhưng khi bà gạt đi, anh Thịnh chắc ngủ rồi, đừng làm phiền, bà đã vô tình giữ cánh cửa thư phòng đóng lại cho kẻ giết người."),
      dict(who="NV1", say="Quân. Nợ cờ bạc, một chữ ký giả, và một cuộc hẹn dưới mưa ở cổng sau. Trên đường về, anh đã đứng dưới cửa sổ thư phòng, và nhìn thấy kẻ giết cha mình qua khe rèm. Anh đã không gõ cửa sổ."),
      dict(who="NV4", say="Cô Diệp. Tên thật là Nguyễn Ngọc Diệp, con gái người công nhân chết năm 1989. Cô vào nhà kẻ thù để tìm một tờ giấy. Nhưng ông Thịnh biết cô là ai từ lâu. Bản di chúc mới để lại cho cô một phần ba tài sản. Để chuộc lỗi."),
      dict(who="NV3", say="Và bác sĩ Hiền. Năm 1986, say rượu, ông tiêm nhầm liều gấp mười, và bà Ngân không qua khỏi. Mười năm sau, khi người bạn sắp chết vì ung thư muốn nói ra sự thật, ông nhặt chiếc chặn giấy hình con nghê. Rồi ông vặn kim đồng hồ tới mười một giờ mười lăm, ngồi xuống bên bà Lan, và nói to giờ. Người khám nghiệm tử thi, và đưa ra giờ chết, chính là kẻ giết người."),
    ],
    debrief=[
      "Đâu là manh mối bạn đã bỏ qua?",
      "Lời khai nào bạn giấu mà nếu nói ra sớm sẽ phá án nhanh hơn? (Thường là Quân và Diệp: bí mật của họ giữ lại hai mảnh then chốt.)",
    ],
  ),
)

# ---- chỉ đạo giọng đọc: mood theo đầu câu; mã file âm thanh cho từng câu ----
MOODS = [
  ("Đà Lạt.", "slow"), ("Bữa ăn kết thúc", "slow"), ("Mười giờ năm mươi,", "tense"), ("Cả biệt thự", "slow"),
  ("Mười giờ năm mươi lăm", "tense"), ("Mười một giờ ba mươi", "shock"), ("Ông Thịnh nằm sấp", "slow"),
  ("Chiếc đồng hồ quả lắc", "slow"), ("Cây đổ chắn đèo", "slow"), ("Và kẻ đó", "whisper"),
  ("Mỗi người hãy tìm", "slow"), ("Hãy nhớ", "whisper"), ("Theo lời bác sĩ", "slow"), ("Gần một giờ sáng", "slow"),
  ("Và khi đó", "whisper"), ("Đến lúc bỏ phiếu", "slow"), ("Trời đã sáng", "calm"), ("Hết giờ khám xét", "tense"),
]
for key, lines in case["narration"].items():
    for i, l in enumerate(lines):
        if not l.get("say"): continue
        l["audio"] = key + "-" + str(i)
        if l.get("voice") == "old": l["mood"] = "old"; continue
        for pre, mood in MOODS:
            if l["say"].startswith(pre): l["mood"] = mood
for i, e in enumerate(case["solution"]["epilogue"]):
    e["audio"] = "epi-" + str(i); e["mood"] = "slow" if e["who"] == "NV3" else "calm"

js = "// Sinh tự động bởi tools/build_case.py — vụ án mẫu\nwindow.KBS_CASES = window.KBS_CASES || {};\nwindow.KBS_CASES[\"hoa-su\"] = " + json.dumps(case, ensure_ascii=False, indent=1) + ";\n"
open(OUT, "w").write(js)
print("ok", len(js))
