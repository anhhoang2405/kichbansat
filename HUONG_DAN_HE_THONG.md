# Hướng dẫn chi tiết hệ thống & Cách sử dụng — Kịch Bản Sát

Tài liệu này mô tả đầy đủ kiến trúc, cơ chế hoạt động và hướng dẫn sử dụng hệ thống **Kịch Bản Sát trực tuyến** cho cả 3 vai trò: **Người chơi**, **Quản lý vận hành**, và **Kỹ thuật / Tác giả kịch bản**.

---

## 1. Tổng quan hệ thống

**Kịch Bản Sát** là ứng dụng web chơi trò chơi phá án nhập vai (murder mystery) nhiều người theo thời gian thực:

- **Quản trò tự động hoàn toàn**: dẫn truyện bằng giọng AI thu sẵn (ElevenLabs / Azure) kết hợp hiệu ứng âm thanh tổng hợp (mưa, sấm, đồng hồ, tim đập, mất điện…), tự đếm giờ, gọi lượt khai báo, mở manh mối, phát gợi ý, tổng hợp phiếu bầu và tính điểm.
- **Bảo mật thông tin từng người**: bộ máy luật chơi (`engine.js`) tách riêng góc nhìn (`viewFor`) cho từng người chơi — trình duyệt chỉ nhận kịch bản và thẻ mà người đó được phép thấy.
- **Gọi thoại tích hợp**: vào phòng là nghe được cả bàn, micro mặc định tắt (bấm nút mic hoặc phím `M` để nói).
- **Kinh doanh & vận hành**: hỗ trợ sảnh chờ phòng thường miễn phí + phòng VIP khóa mật khẩu, biến thể kịch bản riêng cho phòng VIP (Phần 2 — *Hồ sơ mở lại*), đăng nhập Google cho chủ phòng, và trang quản lý tập trung (`quanly.html`).

### Hai chế độ hoạt động

| Tiêu chí | Chế độ Máy chủ thật *(khuyến nghị, đang cấu hình)* | Chế độ P2P không máy chủ *(dự phòng)* |
|---|---|---|
| Kích hoạt khi | `config.js` có `window.KBS_SERVER = "wss://..."` (hoặc thêm `?server=...`) | Để trống `KBS_SERVER` hoặc thêm `?p2p=1` vào URL |
| Nơi chạy luật chơi | Máy chủ Node.js (`server/server.js`) | Trình duyệt của người tạo phòng |
| Khi chủ phòng tắt trang | Phòng **vẫn sống**, tự chuyển quyền chủ phòng | Phòng mất kết nối cho tới khi chủ phòng mở lại |
| Gọi thoại | LiveKit SFU + TURN (`voice-lk.js`) — mượt trên 4G | WebRTC mesh qua PeerJS (`voice.js`) |
| Lưu ván khi khởi động lại | Lưu tự động vào `/var/lib/kichbansat/rooms.json` | Lưu tạm trên `localStorage` của chủ phòng |

### Kiến trúc tổng thể (chế độ Máy chủ thật)

```mermaid
flowchart LR
    subgraph Client["Trình duyệt (GitHub Pages / Static Host)"]
        UI["index.html + app.js<br/>(Người chơi / Người xem)"]
        ADM["quanly.html + quanly.js<br/>(Trang quản lý)"]
        STD["studio.html + studio.js<br/>(Phòng thu giọng AI)"]
    end

    subgraph VPS["VPS Ubuntu (Caddy HTTPS tự động)"]
        CADDY["Caddy Reverse Proxy<br/>443 -> 8787 & 7880"]
        SRV["server/server.js<br/>WebSocket /ws + engine.js"]
        LK["LiveKit Server + TURN<br/>(Kênh thoại WebRTC)"]
        DATA["/var/lib/kichbansat/<br/>rooms.json, admin.json,<br/>vip.json, banned.json"]
    end

    UI <-->|"WebSocket (wss://.../ws)"| CADDY
    ADM <-->|"WebSocket Admin"| CADDY
    CADDY <--> SRV
    SRV <--> DATA
    SRV -->|"Cấp JWT voiceToken"| UI
    UI <-->|"Âm thanh WebRTC"| LK
    CADDY <--> LK
    STD -->|"API trực tiếp từ trình duyệt"| TTS["ElevenLabs / Azure TTS"]
```

---

## 2. Cấu trúc thư mục & Vai trò từng file

### 2.1. Giao diện web chính (Thư mục gốc)

| File | Vai trò |
|---|---|
| `index.html` | Giao diện chính: Trang chủ (chọn vụ, sảnh phòng, tạo/vào phòng) và Phòng chơi (topbar, sơ đồ, kịch bản, thẻ, chat, thoại, bỏ phiếu). |
| `app.js` | Bộ điều khiển giao diện người chơi: quản lý trạng thái hiển thị, xử lý sự kiện bấm nút, đăng nhập Google, nhập mật khẩu VIP, chế độ xem bí mật (`?xem=`), tải ảnh minh họa. |
| `engine.js` | **Trái tim luật chơi** (chạy chung cho cả trình duyệt và `server/server.js`): quản lý phòng chờ, chọn vai, chuyển vòng, Spotlight khai báo, rút/công khai/trao thẻ, xin gợi ý, bỏ phiếu, tính điểm, áp dụng biến thể phòng (`applyVariant`). |
| `net.js` | Tầng mạng tự động chọn chế độ `server` (WebSocket tự nối lại), `p2p` (PeerJS), hoặc `room`. |
| `lobby.js` | Đồng bộ danh sách phòng và số người đang online trên sảnh chung. |
| `audio.js` | Động cơ âm thanh: phát file giọng MP3 thu sẵn (`audio/<mã>/`), tự lùi về Web Speech API nếu thiếu file, tổng hợp toàn bộ tiếng động & âm nền bằng Web Audio API. |
| `voice-lk.js` | Gọi thoại qua máy chủ LiveKit (dùng ở chế độ có máy chủ). |
| `voice.js` | Gọi thoại WebRTC P2P trực tiếp giữa các máy (dùng ở chế độ P2P). |
| `map.js` | Vẽ sơ đồ hiện trường tương tác để người chơi bấm vào từng phòng lục soát manh mối. |
| `config.js` | Cấu hình địa chỉ máy chủ `window.KBS_SERVER` và Google OAuth `window.KBS_GOOGLE_CLIENT_ID`. |
| `slots.js` | Cấu hình sảnh phòng cố định (8 phòng thường `HS01–HS08` + 4 phòng VIP `HSVIP1–HSVIP4` kèm giá & mã băm mật khẩu scrypt). |
| `style.css` | Toàn bộ giao diện tối (dark theme) cho desktop và điện thoại. |
| `quanly.html`, `quanly.js` | **Trang quản lý tổng** cho admin giám sát và điều khiển tất cả các phòng. |
| `studio.html`, `studio.js` | **Phòng thu giọng AI** chạy ngay trên trình duyệt (ElevenLabs / Azure), xuất ra file `.zip` chứa các file MP3 + `manifest.json`. |
| `bao-mat.html` | Trang Quyền riêng tư & Điều khoản (yêu cầu bắt buộc để cấu hình Google OAuth). |
| `artifact.html` | Bản giao diện rút gọn dùng chạy thử trong môi trường nhúng/artifact. |

### 2.2. Dữ liệu vụ án & Tài nguyên

| Thư mục / File | Nội dung |
|---|---|
| `cases/list.js` | Danh sách mã các vụ án hiển thị trên web (`KBS_CASE_LIST`) và mã phiên bản chống cache (`KBS_CASE_VER`). |
| `cases/hoa-su.js` | Vụ án 1: **Đêm cuối ở biệt thự Hoa Sứ** (5 người, đã đóng gói cả bản gốc lẫn biến thể Phần 2 cho `HSVIP1`). |
| `cases/trang-khuyet.js` | Vụ án 2: **Lời ru trăng khuyết** (6 người) — dạng mã hóa AES-GCM, cần mật khẩu để mở khóa. |
| `cases/unlock.js` | Cơ chế hỏi mật khẩu và giải mã vụ án bị khóa ngay trên trình duyệt, lưu kết quả vào `localStorage`. |
| `audio/hoa-su/` | Các file MP3 giọng quản trò thu sẵn + `manifest.json` (gồm cả bộ `VIP-*.mp3` cho Phần 2). |
| `images/hoa-su/` | Ảnh minh họa WebP (ảnh bìa, chân dung nhân vật `char-NV1..5`, ảnh thẻ manh mối, ảnh `VIP-*` cho Phần 2) + `manifest.json`. |
| `images/ung-ho/` | Mã QR ủng hộ tác giả (`qr.jpg`). |
| `vendor/` | Thư viện bên thứ ba lưu cục bộ (`peerjs.min.js`, `livekit-client.umd.js`, `jszip.min.js`). |

### 2.3. Máy chủ Backend (`server/`)

| File | Vai trò |
|---|---|
| `server/server.js` | Máy chủ WebSocket (`/ws`) và HTTP (`/health`), chạy `engine.js`, xác thực Google ID Token, kiểm tra mật khẩu VIP/Admin, cấp JWT LiveKit, giới hạn chống spam, lưu trạng thái phòng. |
| `server/install.sh` | Script cài đặt 1 dòng trên VPS Ubuntu: cài Node.js 22, LiveKit + TURN, Caddy HTTPS tự động, 3 dịch vụ `systemd` và timer `kbs-update` tự kéo code từ `main` mỗi 2 phút. |
| `server/package.json` | Khai báo thư viện máy chủ (`ws`). |

### 2.4. Bộ công cụ tác giả & kiểm thử (`tools/`)

| File / Thư mục | Vai trò |
|---|---|
| `tools/CASE_FORMAT.md` | Tài liệu chuẩn định dạng JSON cho một vụ án. |
| `tools/vu-an/hoa-su.json` | File nguồn JSON gốc của vụ *Hoa Sứ*. |
| `tools/vu-an/bien-the/hoa-su-VIP.json` | File JSON phần thay đổi của bản **VIP Hồ sơ mở lại** (Phần 2). |
| `tools/bien-the/vip-tu.py`, `chung.py` | Script Python sinh ra file `tools/vu-an/bien-the/hoa-su-VIP.json` từ bản gốc. |
| `tools/make_case.py` | Kiểm lỗi JSON, gộp biến thể, xuất ra `cases/<mã>.js` (hỗ trợ `--khoa` để mã hóa và `--dump` để xuất ngược từ `.js` ra `.json`), tự cập nhật `cases/list.js` và `index.html`. |
| `tools/add_images.py` | Cắt đúng tỷ lệ, nén sang `.webp` và cập nhật `images/<mã>/manifest.json`. |
| `tools/docx2txt.py` | Chuyển kịch bản từ file Word (`.docx`) sang văn bản thô để biên tập JSON. |
| `tools/vip-pass.js` | Sinh mật khẩu ngẫu nhiên cho các phòng VIP và ghi mã băm scrypt vào `slots.js`. |
| `tools/room-pass.js` | Sinh mật khẩu phòng cho cơ chế `ROOM_LOCK` cũ (chế độ P2P). |
| `tools/engine-test.js`, `case-test.js`, `e2e*.js` | Bộ bài kiểm thử tự động luật chơi và kiểm thử trình duyệt thực tế. |

---

## 3. Cơ chế hoạt động chi tiết của hệ thống

### 3.1. Tiến trình một ván chơi (`engine.js`)
Một ván chuẩn gồm các giai đoạn tuần tự (cấu hình trong `phases` của từng vụ):
1. **Phòng chờ (`phase = -1`)**: Người chơi vào phòng, chọn nhân vật (mỗi người 1 vai). Bắt buộc đủ số người theo kịch bản mới bắt đầu được *(trừ khi Quản lý bật chế độ "Cho chơi thiếu người" để thử nghiệm)*.
2. **Mở màn (`intro`)**: Tắt đèn, hiệu ứng sấm chớp, quản trò đọc bối cảnh vụ án.
3. **Đọc kịch bản riêng (`read`)**: Mỗi người chỉ nhìn thấy câu chuyện và nhiệm vụ riêng của nhân vật mình (có thể bấm nghe đọc to).
4. **Khai báo theo lượt (`spotlight`)**: Quản trò gọi tên từng người giới thiệu & khai báo vị trí theo đồng hồ đếm ngược; nói xong bấm "Xong lượt".
5. **Lục soát Vòng 1 (`search r1`)**: Quản trò tự mở các thẻ hiện trường (`scene`). Mỗi người có số lượt lục soát nhất định trên sơ đồ (không được lục phòng riêng của chính mình nếu `ownRoom: false`). Thẻ rút về nằm trong tay riêng; người chơi tự chọn **Công khai cho cả bàn** hoặc **Đưa riêng cho 1 người**.
6. **Thảo luận 1**: Cả bàn trao đổi bằng thoại/chat. Có thể xin gợi ý (quá nửa bàn đồng ý thì quản trò mở).
7. **Diễn biến mới & Lục soát Vòng 2 (`twist` + `search r2`)**: Mở thẻ Twist (và Màn 2 nếu vụ án có `act2`), mở thêm địa điểm mới. Kết thúc vòng, các thẻ quan trọng đánh dấu `★` chưa ai rút sẽ tự động công khai để không bị kẹt mạch suy luận.
8. **Thảo luận cuối & Bỏ phiếu (`vote`)**: Mỗi người chọn 3 đáp án (Hung thủ, Thời điểm/Thủ pháp, Động cơ).
9. **Phục bàn & Tính điểm (`final`)**: Quản trò đọc lời giải từng nhân vật (`epilogue`), công bố bảng điểm (điểm đoán đúng + điểm hoàn thành nhiệm vụ bí mật của từng vai) và toàn bộ thẻ.

### 3.2. Sảnh chờ, Phòng thường, Phòng VIP & Bản Phần 2
- Vụ có khai báo trong `slots.js` (hiện tại là `hoa-su`) sẽ hiển thị **Sảnh chờ** gồm:
  - **8 phòng thường miễn phí**: `HS01` đến `HS08`.
  - **4 phòng VIP có mật khẩu**: `HSVIP1` đến `HSVIP4` (`Giá tri ân 99k/phòng`).
- **Phân biệt bản chơi ở phòng VIP**:
  - `HSVIP1` tự động kích hoạt biến thể **`VIP` ("Đêm cuối ở biệt thự Hoa Sứ · Hồ sơ mở lại")** thông qua `applyVariant(c, code)` trong `engine.js` — thay đổi hoàn toàn hung thủ, hiện trường, manh mối, ảnh vật chứng (`VIP-*.webp`) và 19 câu giọng dẫn truyện (`VIP-*.mp3`).
  - `HSVIP2`, `HSVIP3`, `HSVIP4` dùng bản gốc.
- **Quy định người xem**:
  - Phòng thường đang chơi **không nhận người xem mới**.
  - Phòng VIP đang chơi nhận tối đa **2 người xem** (cần nhập đúng mật khẩu VIP).
  - Quản lý vào xem bằng mã bí mật (`?xem=...`) được ẩn danh hoàn toàn và không tính vào giới hạn.

### 3.3. Khôi phục kết nối & Chống mất ván
- **Rớt mạng / đổi thiết bị**: Người chơi vào lại đúng mã phòng bằng trình duyệt cũ sẽ tự nhận lại vai nhờ `kbs-pid` lưu trong `localStorage`. Nếu đổi sang máy/trình duyệt khác, chỉ cần nhập **đúng tên cũ** khi máy cũ đã ngắt kết nối — máy chủ sẽ tự trả lại ghế cũ (`adopt`).
- **Chủ phòng rời đi**: Máy chủ tự chuyển quyền chủ phòng cho người chơi đang online tiếp theo; chỉ đóng phòng khi không còn ai.
- **Tự dọn phòng trống**: Phòng chờ hoặc phòng sảnh cố định bỏ trống > 15 phút tự đóng; phòng ngoài sảnh đang chơi dở được giữ tới 3 tiếng.
- **Lưu ổ cứng**: `server.js` ghi toàn bộ trạng thái phòng ra `DATA_DIR/rooms.json` mỗi 5 giây và khi tắt tiến trình, nên khởi động lại máy chủ không làm mất ván đang chơi.

### 3.4. Bảo mật & Chống phá phòng
- **Đăng nhập Google**: Khi `config.js` có `KBS_GOOGLE_CLIENT_ID`, người mở phòng mới phải đăng nhập Google. Máy chủ xác thực chữ ký RS256 bằng khóa công khai Google và lưu email chủ phòng để trang quản lý theo dõi/chặn (`DATA_DIR/banned.json`).
- **Mật khẩu Admin & VIP**: Lưu bằng hàm băm `scrypt` + muối ngẫu nhiên (`DATA_DIR/admin.json`, `DATA_DIR/vip.json`), so sánh chống tấn công thời gian (`timingSafeEqual`).
- **Chống dò mật khẩu**: Nhập sai mã quản lý hoặc mật khẩu VIP **5 lần** trong 10 phút sẽ bị **khóa IP 15 phút**.
- **Giới hạn tải**: Tối đa 500 phòng đồng thời, 20 lần tạo phòng/giờ/IP, 40 kết nối WebSocket/IP, 60 tin nhắn/5 giây/kết nối.

---

## 4. Hướng dẫn sử dụng — Người chơi & Chủ phòng

### 4.1. Vào chơi
1. Mở trang web chính (`index.html`).
2. Nhập **Tên của bạn** (nhớ kỹ tên này phòng trường hợp rớt mạng cần vào lại bằng máy khác).
3. **Nên đeo tai nghe** và bấm **Thử âm thanh** để kiểm tra loa & giọng dẫn.
4. Chọn cách vào phòng:
   - **Với vụ có sảnh chờ (Hoa Sứ)**: Bấm chọn trực tiếp một phòng trong lưới phòng thường (`HS01–HS08`) hoặc phòng VIP (`HSVIP1–HSVIP4`, nhập mật khẩu do quản lý cung cấp).
   - **Với vụ khác / vào bằng mã**: Bấm **Tạo phòng mới** (đăng nhập Google nếu được yêu cầu) rồi gửi mã phòng hoặc link mời cho bạn bè; hoặc nhập **MÃ PHÒNG** rồi bấm **Vào phòng**.
   - *(Lưu ý: nếu mở link từ trong app TikTok, Facebook, Zalo, Threads mà gặp lỗi đăng nhập Google, hãy bấm nút `⋯` / `⋮` chọn **Mở bằng trình duyệt Chrome/Safari**.)*

### 4.2. Thao tác trong phòng chơi
- **Chọn vai**: Bấm vào nhân vật muốn đóng. Chủ phòng có thể bấm đảo vai ngẫu nhiên.
- **Nhịp chơi (chủ phòng chọn trước khi bắt đầu)**: Chọn tốc độ thời gian các vòng (bản chuẩn ~150 phút hoặc nhịp nhanh hơn; thêm `?dev=1` khi chạy thử để có nhịp siêu nhanh ~5 phút).
- **Nói chuyện (Thoại)**:
  - Vào phòng là tự nghe được cả bàn.
  - Bấm nút micro `🎙` trên thanh trên cùng hoặc nhấn phím **`M`** để bật/tắt mic.
- **Âm thanh**:
  - `🔈 Tắt tiếng`: tắt/bật nhanh toàn bộ âm thanh game.
  - `🔊`: mở bảng chỉnh âm lượng tổng, tiếng mưa nền, bật/tắt giọng đọc, tốc độ đọc, hoặc nghe lại lời dẫn vòng hiện tại.
- **Lục soát & Thẻ manh mối**:
  - Sang tab **Sơ đồ / Lục soát**, bấm vào địa điểm để rút thẻ.
  - Vào tab **Thẻ của tôi** để đọc thẻ vừa rút, chọn **Công khai** (cả bàn đều xem) hoặc **Đưa riêng** cho một nhân vật.
- **Chat**: Chọn gửi cho **Cả bàn** hoặc **Nhắn riêng** cho 1 nhân vật ở ô chọn cạnh khung nhập tin nhắn.
- **Quyền điều khiển của Chủ phòng** (góc phải trên):
  - `⏸` Tạm dừng / chạy tiếp đồng hồ.
  - `+5'` Cộng thêm 5 phút cho vòng hiện tại.
  - `⏭` Chuyển nhanh sang vòng kế tiếp.
  - Khóa phòng, chuyển người chơi thành người xem (khi ở phòng chờ), tắt mic người gây ồn.

---

## 5. Hướng dẫn sử dụng — Quản lý vận hành (`quanly.html`)

Truy cập đường dẫn `/quanly.html` trên tên miền web của bạn.

### 5.1. Đăng nhập & Đổi mã quản lý
1. Nhập **Mã quản lý** để vào bảng điều khiển (trình duyệt tự nhớ mã trong `localStorage` cho lần mở sau; bấm **Thoát** để xóa).
2. **Đổi mã quản lý** (rất nên làm ngay sau khi triển khai máy chủ):
   - Mở mục **⚙️ Công cụ khác** ở cuối trang -> **🔑 Đổi mã quản lý**.
   - Nhập mã mới (10–100 ký tự). Mã mới chỉ lưu dạng băm trong `DATA_DIR/admin.json` trên VPS, không nằm trong mã nguồn GitHub. Mã cũ lập tức hết hiệu lực.

### 5.2. Giám sát tổng quan
Thanh thống kê trên cùng hiển thị thời gian thực:
- Người đang online trên web, số phòng đang chơi / đang chờ / trống, tổng người trong phòng, số người đang bật mic, và **số phòng cần xem** (tự động nhấp nháy cảnh báo đỏ khi phòng đang chơi có người rớt mạng hoặc đang bị tạm dừng).
- **Thông báo toàn hệ thống**: Gõ vào ô `📢 Thông báo cho tất cả các phòng` rồi bấm **Gửi tất cả** (hữu ích trước khi bảo trì).
- **🧹 Đóng phòng bỏ hoang**: Đóng hàng loạt các phòng chờ chỉ còn 0–1 người online.

### 5.3. Quy trình bán & quản lý Phòng VIP
Bấm vào ô phòng **VIP 1..4** trong lưới để mở bảng điều khiển bên phải:
1. **Ghi chú khách hàng**: Ghi tên khách, giờ đặt, đã chuyển khoản chưa vào ô ghi chú rồi bấm **💾 Lưu ghi chú** (lưu bền vững trong `vip.json` trên VPS).
2. **Đổi mật khẩu phòng VIP** (làm trước khi giao phòng cho nhóm mới):
   - Có thể gõ **mật khẩu tự đặt** (chỉ chữ không dấu và số, tối thiểu 4 ký tự, không phân biệt hoa thường) **hoặc để trống** để hệ thống sinh ngẫu nhiên 8 ký tự dạng `XXXX-XXXX`.
   - Bấm **🔁 Đổi mật khẩu VIP** -> bấm **📋 Chép mật khẩu** gửi cho khách.
   - Mật khẩu cũ hết tác dụng ngay; người đang ở sẵn trong phòng không bị đá ra.

### 5.4. Điều khiển từng phòng & Xem bí mật
Khi chọn một phòng đang hoạt động, quản lý có đầy đủ nút tác vụ:
- **⏸ Tạm dừng / ▶ Chạy tiếp**, **➕ Thêm 5 phút**, **⏭ Sang vòng tiếp**, **🔒 Khóa / 🔓 Mở khóa phòng**.
- **🧪 Cho chơi thiếu người** *(chỉ hiện khi phòng đang ở trạng thái chờ)*: Bật để cho phép phòng đó bắt đầu khi chưa đủ số người (dùng để test kịch bản hoặc hướng dẫn).
- **👁 Vào xem bí mật**: Mở tab mới vào thẳng phòng chơi dưới dạng quản lý ẩn danh — thấy toàn bộ thẻ, phiếu bầu, mọi tin nhắn riêng, nghe được thoại và có toàn quyền điều khiển ngay trong phòng.
- **Quản lý từng người**: Tắt mic (`🔇`), mời người chơi hoặc người xem ra khỏi phòng (`🚪` — chặn vào lại phòng đó).
- **Nhắn riêng cho phòng**: Gửi thông báo nổi bật vào log và toast của riêng phòng đó.
- **⛔ Chặn người mở phòng**: Chặn vĩnh viễn tài khoản Google đã tạo phòng này (`banned.json`) và đóng phòng ngay lập tức.
- **❌ Đóng phòng**: Kết thúc phòng và đẩy toàn bộ người chơi về trang chủ.

---

## 6. Hướng dẫn sử dụng — Kỹ thuật & Tác giả kịch bản

### 6.1. Chạy thử trên máy cá nhân (Local)

**Cách A — Chạy web tĩnh (chế độ P2P hoặc nối tới server thật trong `config.js`):**
```powershell
python -m http.server 8080
```
Mở `http://localhost:8080` (thêm `?dev=1` để thử nhanh ~5 phút, thêm `?p2p=1` để ép không dùng server thật).

**Cách B — Chạy trọn bộ cùng máy chủ Node cục bộ:**
```powershell
# Cửa sổ 1: chạy web tĩnh
python -m http.server 8080

# Cửa sổ 2: chạy máy chủ ván chơi (lần đầu chạy npm install trong thư mục server)
cd server
npm install
node server.js
```
Mở trình duyệt vào `http://localhost:8080/?server=ws://localhost:8787&dev=1` (mở nhiều tab để giả lập nhiều người chơi). Nếu muốn thử cả thoại cục bộ, chạy thêm `livekit-server --dev --node-ip 127.0.0.1` và đặt biến môi trường `LIVEKIT_URL`, `LIVEKIT_KEY`, `LIVEKIT_SECRET`.

### 6.2. Bảng tham số URL hữu ích

| URL / Tham số | Tác dụng |
|---|---|
| `/?vu=hoa-su` hoặc `/?vu=trang-khuyet` | Mở thẳng vụ án chỉ định. |
| `/?room=HS01` | Điền sẵn mã phòng (tự vào nếu đã lưu tên). |
| `/?dev=1` | Bật chế độ thử máy: nhịp chơi siêu nhanh (~5 phút), mỗi tab tạo `PID` riêng, trên `localhost` cho phép chơi thiếu người. |
| `/?server=ws://localhost:8787` | Trỏ tạm tới máy chủ WebSocket khác mà không cần sửa `config.js`. |
| `/?p2p=1` | Ép chạy chế độ P2P (bỏ qua `KBS_SERVER` trong `config.js`). |
| `/?signal=localhost:9000` | Dùng máy chủ signaling PeerJS cục bộ (`node tools/peer-server.js`) khi chạy P2P. |
| `/?room=HS01&xem=<mã quản lý>` | Vào phòng ở chế độ quản lý xem bí mật. |
| `/?tao=1&ten=Admin&chixem=1` | Tự động tạo phòng mới (tùy chọn `chixem=1` để chỉ xem không nhận vai). |
| `/studio.html?vu=hoa-su` | Mở phòng thu giọng AI cho vụ `hoa-su`. |
| `/studio.html?vu=hoa-su&bien=VIP` | Mở phòng thu chỉ lọc **các câu mới của biến thể VIP** (Phần 2). |

### 6.3. Quy trình thêm hoặc sửa vụ án
1. *(Nếu khởi đầu từ file Word)* Chuyển sang text:
   ```powershell
   python tools/docx2txt.py duong-dan/kich-ban.docx
   ```
2. Soạn hoặc sửa file JSON nguồn tại `tools/vu-an/<mã-vụ>.json` theo chuẩn trong [tools/CASE_FORMAT.md](tools/CASE_FORMAT.md).
   *(Muốn xuất ngược file `.js` đang có ra `.json`: `python tools/make_case.py --dump hoa-su`.)*
3. Biên dịch, kiểm lỗi và tự đăng ký vụ án:
   ```powershell
   # Vụ công khai bình thường:
   python tools/make_case.py tools/vu-an/<mã-vụ>.json

   # Vụ khóa mật khẩu (mã hóa AES-GCM vào cases/<mã>.js):
   python tools/make_case.py duong-dan/<mã-vụ>.json --khoa <mat-khau>
   ```
   Lệnh này tự động kiểm tra toàn bộ thẻ, địa điểm, nhân vật, nhiệm vụ, lời dẫn; tự gộp các biến thể trong `tools/vu-an/bien-the/<mã>-*.json`; sinh `cases/<mã>.js` và tự tăng số phiên bản trong `cases/list.js` + `index.html`.
4. **Sửa biến thể Phần 2 (VIP 1 của Hoa Sứ)**:
   ```powershell
   python tools/bien-the/vip-tu.py
   python tools/make_case.py tools/vu-an/hoa-su.json
   ```
5. **Thêm / cập nhật ảnh minh họa** (yêu cầu Python + Pillow):
   ```powershell
   $env:CASE="hoa-su"
   python tools/add_images.py anh-bia.png cover anh-nv1.png char-NV1 the-v1.png V1-01
   ```
   Ảnh tự cắt đúng khung (`16:9` cho cảnh, `1:1` cho nhân vật, `4:3` cho manh mối), nén `.webp` và ghi mã hash vào `images/<mã>/manifest.json`. Ảnh riêng của bản VIP đặt tiền tố `VIP-` (ví dụ `VIP-V1-01`).
6. **Thu giọng đọc AI bằng Phòng thu (`studio.html`)**:
   - Mở `http://localhost:8080/studio.html?vu=hoa-su` (hoặc thêm `&bien=VIP` cho Phần 2).
   - Chọn **ElevenLabs** (khuyến nghị `Eleven v3` cho biểu cảm) hoặc **Microsoft Azure**, dán API Key (chỉ chạy trong trình duyệt, không lưu lên server).
   - Bấm **Tải danh sách giọng** -> chọn giọng Nam / Ông già / Nữ -> bấm **Thu giọng** -> bấm **Tải về (.zip)**.
   - Giải nén file zip vào thư mục `audio/<mã-vụ>/` (đảm bảo cập nhật cả `manifest.json`).

### 6.4. Đổi mật khẩu phòng VIP qua dòng lệnh (tùy chọn)
Bình thường nên đổi trực tiếp trên `quanly.html` (nhanh, lưu ở `DATA_DIR/vip.json` trên VPS). Nếu muốn đổi mật khẩu mặc định trong mã nguồn `slots.js`:
```powershell
node tools/vip-pass.js hoa-su 4       # Đổi cả 4 phòng VIP
node tools/vip-pass.js hoa-su 4 2     # Chỉ đổi phòng VIP 2
```
Sau khi commit và đẩy lên `main`, máy chủ sẽ tự đọc lại `slots.js` trong vòng 30 giây.

### 6.5. Triển khai & Vận hành máy chủ VPS (Ubuntu)
Trên một VPS Ubuntu mới (quyền `root`), chạy duy nhất 1 lệnh:
```bash
curl -fsSL https://raw.githubusercontent.com/danghoangtnh-lab/kichbansat/main/server/install.sh | bash
```
*(Nếu có tên miền riêng, chạy: `DOMAIN=game.tenmien.com LKDOMAIN=thoai.tenmien.com bash install.sh`.)*

Script tự động cài đặt và cấu hình:
- Mã nguồn tại `/opt/kichbansat` và dữ liệu bền vững tại `/var/lib/kichbansat/` (`rooms.json`, `admin.json`, `vip.json`, `banned.json`).
- File cấu hình môi trường `/etc/kichbansat.env` (cổng `8787`, `LIVEKIT_URL`, `LIVEKIT_KEY`, `LIVEKIT_SECRET`).
- **4 dịch vụ systemd**:
  - `kbs-server`: máy chủ Node ván chơi.
  - `livekit`: máy chủ thoại + TURN (cổng TCP `7881`, UDP `3478`, UDP `50000–60000`).
  - `caddy`: reverse proxy + tự gia hạn chứng chỉ HTTPS (cổng `80`, `443`).
  - `kbs-update.timer`: cứ **2 phút** tự chạy `/usr/local/bin/kbs-update` để `git fetch` nhánh `main` và chỉ restart `kbs-server` khi `server/` hoặc `engine.js` thay đổi.

**Các lệnh quản trị VPS thường dùng:**
```bash
# Kiểm tra tình trạng sức khỏe máy chủ
curl https://<DOMAIN>/health

# Xem nhật ký hoạt động
journalctl -u kbs-server -n 50 -f
journalctl -u livekit -n 50
journalctl -u caddy -n 50

# Khởi động lại thủ công khi cần
systemctl restart kbs-server livekit caddy
```
Sau khi cài xong VPS, dán địa chỉ `wss://<DOMAIN>` vào `window.KBS_SERVER` trong [config.js](config.js).

### 6.6. Chạy kiểm thử tự động
```powershell
cd tools
npm install

# Kiểm thử luật chơi toàn ván (không cần trình duyệt)
node engine-test.js
node case-test.js hoa-su

# Kiểm thử trình duyệt thật (cần web tĩnh ở cổng 8080 và server/peer-server đang chạy)
node e2e.js
node e2e-server.js
```

---

## 7. Lưu ý quan trọng về xuất bản hiện tại (Git & GitHub Pages)

- **Trên máy hiện tại**: nhánh `main` đang ở commit **`88ffae2`** (bản đầy đủ mới nhất trước khi dừng hoạt động, gồm cả Phần 2 VIP 1 và 19 file giọng quản trò).
- **Trên GitHub (`origin/main`)**: hiện vẫn đang là bản trang thông báo tạm dừng hoạt động (`5abbc9b`).
- **Chú ý**:
  - Không chạy `git pull` khi đang giữ bản đầy đủ ở máy, tránh kéo nhầm lịch sử trang tạm dừng.
  - Khi nào sẵn sàng **mở lại trang web** (và cho VPS tự động kéo lại code đầy đủ qua `kbs-update.timer`), chạy:
    ```powershell
    git push --force-with-lease origin main
    ```
  - Nếu cần đổi tên miền / IP VPS mới sau khi mở lại, nhớ cập nhật `window.KBS_SERVER` trong `config.js` trước khi push.
