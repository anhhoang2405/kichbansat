# Định dạng vụ án (tools/vu-an/<mã>.json)

Mỗi vụ là một file JSON. `python3 tools/make_case.py tools/vu-an/<mã>.json` kiểm lỗi, sinh `cases/<mã>.js` và thêm vụ vào `cases/list.js` (trang chủ tự hiện nút chọn vụ). Mẫu đầy đủ: `tools/vu-an/hoa-su.json` (chỉ đọc phần cần, file dài).

## Trường chính

| Trường | Ý nghĩa |
|---|---|
| `id` | mã vụ, chữ thường không dấu, gạch ngang (vd `ga-tau-dem`). Cũng là thư mục `audio/<id>/`, `images/<id>/` |
| `title`, `tagline` | tên vụ, một câu giới thiệu |
| `brand` | chữ ngắn góc trái trên cùng khi đang chơi (vd "Hoa Sứ") |
| `hero` | câu hỏi lớn ở trang chủ, xuống dòng bằng `\n` (vd "Ai đã giết\nông chủ đồn điền?") |
| `welcome` | câu chào khi bấm Thử âm thanh |
| `players` | số người = số nhân vật. `minutes`, `difficulty` ("Dễ"/"Trung bình"/"Khó") |
| `rules` | 3-4 câu luật (chép từ hoa-su, sửa chi tiết) |
| `intro` | danh sách đoạn văn bối cảnh (tab Bối cảnh) |
| `characters` | xem dưới |
| `locations` | `{ "r1": [địa điểm vòng 1], "r2": [địa điểm vòng 2] }`. Mỗi địa điểm phải có ít nhất 1 thẻ |
| `roomOwner` | `{ "Phòng X": "NV2" }`: phòng riêng, vòng có `ownRoom:false` chủ phòng không lục được |
| `cards` | `{ scene, r1, twist, r2 }`: scene mở lúc vào vòng 1, twist mở lúc vào vòng 2, r1/r2 nằm ở địa điểm để rút |
| `phases` | các giai đoạn (chép khung 9 giai đoạn của hoa-su, sửa `scene`, `minutes`, `help`) |
| `narration` | lời dẫn theo `phases[].narrate`: `{ "intro": [dòng, ...], "read": [...], ... }` |
| `hints` | 2-3 gợi ý (người chơi xin, quá nửa bàn đồng ý mới mở) |
| `ballot` | phiếu: `culprit`, `time`, `motive` (đúng 3 câu này) |
| `scoring` | `innocent` (điểm cho người vô tội) + `missions` (nhiệm vụ từng nhân vật) |
| `solution` | `summary`, `chain` (các bước suy luận), `epilogue` (phục bàn từng người), `debrief` |
| `map` | bỏ trống = sơ đồ lưới tự vẽ từ địa điểm; hoặc `{ "floors": [ { "name": "Tầng 1", "rooms": ["Phòng khách", {"name":"Phòng ăn","loc":null}] } ] }` (`loc:null` = phòng chỉ để nhìn, không lục) |
| `mapTitle` | tiêu đề sơ đồ ở tab Bối cảnh |

## Nhân vật

```json
{ "id": "NV1", "name": "Họ tên đầy đủ", "short": "Tên gọi ngắn", "age": 35, "gender": "nam",
  "role": "Quan hệ với nạn nhân", "look": "Trang phục nhận diện", "room": "Phòng X", "color": "#b9894f",
  "culprit": true,
  "story": ["Đoạn 1 kể ngôi TÔI, văn xuôi liền mạch...", "Đoạn 2...", "Dòng giờ: 20:30 tôi ..."],
  "missionsText": ["Nhiệm vụ 1 viết cho người chơi", "Nhiệm vụ 2"] }
```
Chỉ đúng một người `culprit: true`. `story` PHẢI là lời tự sự ngôi thứ nhất "tôi", văn xuôi (không gạch đầu dòng khô khan); cuối kịch bản nói rõ "tôi là hung thủ" hoặc "tôi không giết ông ấy".

## Thẻ manh mối

```json
{ "id": "V1-02", "star": false, "loc": "Thư phòng", "title": "Đồng hồ quả lắc",
  "text": "Nội dung người chơi đọc", "kind": "Then chốt", "gm": "Ghi chú đáp án (chỉ hiện lúc phục bàn)" }
```
Mã: scene và r1 dùng `V1-xx`, twist dùng `T-xx`, r2 dùng `V2-xx`. `star: true` = thẻ quan trọng, nếu không ai rút thì cuối vòng 2 tự công khai. `kind`: "Then chốt" / "Hỗ trợ" / "Nhiễu" / "Bí mật".

## Giai đoạn (phases)

Các khóa dùng được: `key, name, minutes, ambience, scene, narrate, help, showScript, spotlight{seconds,startAtRemaining,label}, reveal ("scene"|"twist"), search{round:"r1"|"r2", perPlayer, ownRoom}, revealStarsAtEnd, hints, vote, final`. Giai đoạn cuối `final: true`, phải có một giai đoạn `vote: true`.

`ambience` (tiếng nền): `storm` mưa gió, `clock` tích tắc, `fire` lò sưởi, `heart` tim đập, `dawn` bình minh, `dark` mưa nhẹ, tiếng ù rợn người.

## Dòng lời dẫn

`{ "say": "câu đọc", "sfx": "...", "vfx": "...", "voice": "old", "pause": 1.2, "mood": "slow" }` (đều tùy chọn).
- `sfx`: thunder, rainUp, wind, glass, chime1, clockStrike, shatter, powerDown, scream, sting, heartbeat, paper, doorCreak, fireCrackle, dawn, whoosh, tick, message, turn, swell
- `vfx`: lightning, blackout, flash
- `mood` (cách đọc): slow, tense, shock, whisper, calm. `voice:"old"` = giọng nạn nhân/ông già.
- Viết số giờ bằng chữ cho giọng đọc ("mười giờ năm mươi"). `audio` tự sinh, không cần ghi.

## Phiếu và điểm

```json
"ballot": { "culprit": {"label":"Ai là hung thủ?","answer":"NV3"},
  "time": {"label":"Câu hỏi then chốt (thời điểm/thủ pháp)","options":[{"id":"a","text":"..."},{"id":"b","text":"..."}],"answer":"a","scoreText":"Đúng thời điểm"},
  "motive": {"label":"Động cơ?","options":[4 lựa chọn],"answer":"..."} },
"scoring": { "innocent": {"culprit":3,"time":1,"motive":1},
  "missions": { "NV1": [ {"type":"cardHidden","card":"V2-06","pts":2,"text":"Giữ kín được ..."} ] } }
```
Loại nhiệm vụ: `cardHidden {card}` thẻ không bị công khai, `holdsCard {card}` cuối ván đang giữ thẻ, `notTopVoted {who}` người đó không bị nhiều phiếu nhất, `majority {q, value}` đa số chọn đáp án đó. Hung thủ nên có `notTopVoted` chính mình (5 điểm). Mỗi nhân vật phải có nhiệm vụ.

`epilogue`: `[{ "who": "NV5", "say": "Phục bàn kể về người này..." }]`, người hung thủ để cuối.

## Trường tùy chọn thêm (từ vụ trang-khuyet)

- `cards.final`: chồng hồ sơ cuối, chỉ mở khi vào giai đoạn có `reveal: "final"`.
- Nhân vật `act2`: danh sách đoạn văn "Màn 2", hiện trong kịch bản riêng từ giai đoạn có `act2: true` trở đi.
- `cardIds: true`: thẻ hiện theo mã riêng ("Thẻ A1", "Thẻ B2") thay cho "Manh mối N", để lời giải nhắc mã được.
- `ballot.time.short`, `ballot.motive.short`: chữ ngắn khi xem phiếu; `ballot.motive.scoreText`: dòng tính điểm câu 3 (mặc định "Đúng động cơ"). Câu 2, 3 có thể là câu hỏi bất kỳ (vd "Án mạng hay tai nạn?", "Trăng Khuyết là ai?").
- `revealStarsAtEnd` ở vòng 1 chỉ mở thẻ ★ của vòng 1; ở vòng 2 mở thẻ ★ của cả hai vòng.
- Thử cả ván trên trình duyệt: `E2E_FULL=1 VU=<mã> node tools/e2e-case.js`.
- Vụ có mật khẩu (bản demo): `python3 tools/make_case.py <đường dẫn json> --khoa <mật khẩu>` chỉ ghi dữ liệu mã hóa vào cases/<mã>.js; nguồn JSON để ngoài kho mã. Thử: `MATKHAU=<mk> VU=<mã> node tools/e2e-unlock.js`.
