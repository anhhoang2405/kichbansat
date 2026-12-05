# Kịch Bản Sát trực tuyến (bản chơi thử)

Web chơi kịch bản sát nhiều người, quản trò tự động có giọng dẫn truyện và tiếng động. Vụ án đầu tiên: **Đêm cuối ở biệt thự Hoa Sứ** (5 người, ~150 phút).

## Chạy thử trên máy

Cần một máy chủ tĩnh bất kỳ (mở thẳng file `index.html` cũng chạy được trên Chrome/Edge):

```bash
python3 -m http.server 8080
# mở http://localhost:8080
```

Mở nhiều tab để thử nhiều người chơi; mỗi tab là một người. Thêm `?dev=1` vào địa chỉ để có nhịp "Thử máy (~5 phút)".

## Đưa lên mạng

Đây là trang tĩnh, không cần máy chủ hay cơ sở dữ liệu. Đưa cả thư mục (trừ `tools/`) lên một trong các nơi sau:

- **GitHub Pages**: tạo repo, đẩy code, bật Pages ở nhánh `main`.
- **Vercel / Netlify / Cloudflare Pages**: kéo thả thư mục hoặc nối repo GitHub, không cần cấu hình build.

## Cách hoạt động

- **Kết nối**: WebRTC qua PeerJS (`net.js`). Người tạo phòng là máy chủ kiêm quản trò; mã phòng 5 ký tự là địa chỉ của máy đó trên dịch vụ kết nối công khai miễn phí của PeerJS. Người chơi nối thẳng tới máy chủ phòng.
- **Luật chơi**: `engine.js` giữ toàn bộ trạng thái (ai giữ thẻ nào, thẻ nào đã công khai, lượt lục soát, phiếu bầu, điểm) và gửi cho mỗi người một góc nhìn riêng, nên người chơi không nhận được kịch bản hay thẻ của người khác qua mạng.
- **Quản trò máy**: đếm giờ từng vòng, chuyển vòng khi hết giờ hoặc khi cả bàn bấm "Sẵn sàng", gọi tên từng người khai báo, mở thẻ hiện trường và thẻ twist, công khai thẻ ★ bị sót, phát gợi ý khi quá nửa bàn xin, tính điểm và kể phục bàn.
- **Âm thanh**: `audio.js` tổng hợp toàn bộ tiếng động bằng Web Audio (mưa, gió, sấm, chuông đồng hồ quả lắc, tiếng tích tắc, lò sưởi, bình vỡ, mất điện, tiếng hét, tim đập), không cần file âm thanh. Lời dẫn đọc bằng giọng tiếng Việt có sẵn của trình duyệt (tốt nhất là Microsoft Edge: giọng HoaiMy, NamMinh); máy không có giọng Việt thì chỉ hiện phụ đề.
- **Dữ liệu vụ án**: mỗi vụ là một file nguồn `tools/vu-an/<mã>.json` (định dạng: `tools/CASE_FORMAT.md`). `python3 tools/make_case.py tools/vu-an/<mã>.json` kiểm lỗi, sinh `cases/<mã>.js` và thêm vào `cases/list.js`. Có từ 2 vụ trở lên thì trang chủ hiện nút chọn vụ; người vào phòng bằng mã tự được chuyển sang đúng vụ của phòng.
- **Thêm vụ từ file Word**: `python3 -I tools/docx2txt.py kich-ban.docx` ra văn bản, soạn file JSON theo định dạng trên, chạy `make_case.py`, rồi thử `node tools/case-test.js <mã>` (chơi hết ván bằng luật thật) và `VU=<mã> node tools/e2e-case.js` (trình duyệt thật).

## Giới hạn đã biết

- Máy người tạo phòng phải mở trang suốt ván. Nếu lỡ tải lại, trang tự khôi phục phòng; người chơi tự nối lại.
- Một số mạng di động hoặc mạng công ty chặn kết nối trực tiếp. Khi đó cần thêm máy chủ TURN (khai báo qua `window.KBS_TURN`).
- Đáp án nằm trong mã nguồn trang, người rành kỹ thuật có thể mở ra xem. Bản chính thức nên chuyển phần luật chơi lên máy chủ (ví dụ Supabase).

## Thử nghiệm tự động

```bash
cd tools && npm install
node peer-server.js &            # máy chủ kết nối cục bộ ở cổng 9000
(cd .. && python3 -m http.server 8080 &)
node engine-test.js              # chạy luật chơi từ đầu tới cuối
node e2e.js                      # 5 trình duyệt chơi hết một ván
```

## Máy chủ thật (từ 12/2026)

Khi `config.js` có `window.KBS_SERVER = "wss://…"`, web chạy chế độ có máy chủ: phòng và luật chơi nằm trên máy chủ
(`server/server.js`, dùng lại `engine.js`), ai tắt trang phòng cũng không sập; thoại đi qua LiveKit (`voice-lk.js`).
Để trống thì web chạy kiểu cũ (P2P PeerJS). Thử nhanh: thêm `?server=ws://localhost:8787` vào link, `?p2p=1` để ép kiểu cũ.

- Cài máy chủ: trên Ubuntu mới, chạy bằng root `curl -fsSL https://raw.githubusercontent.com/danghoangtnh-lab/kichbansat/main/server/install.sh | bash`
  (cài Node, LiveKit có TURN, Caddy HTTPS với tên miền miễn phí `<ip>.sslip.io`, tự kéo code từ `main` mỗi 2 phút).
- Phòng được lưu ở `/var/lib/kichbansat/rooms.json`: khởi động lại máy chủ không mất ván.
- Thử: `python3 -m http.server 8080`, `node server/server.js`, `livekit-server --dev --node-ip 127.0.0.1`, rồi `RESTART=… node tools/e2e-server.js`.
