// Sơ đồ: vụ Hoa Sứ vẽ tay riêng (CASE.map = "hoa-su"), vụ khác vẽ lưới tự động. Vẽ bằng SVG, chữ tiếng Việt rõ ràng). Phòng có `loc` trùng tên địa điểm lục soát thì bấm được.
(function () {
  const F1 = [
    { name: "Phòng cô Diệp", loc: "Phòng Diệp", x: 40, y: 40, w: 150, h: 140 },
    { name: "Phòng khách", loc: "Phòng khách", x: 190, y: 40, w: 200, h: 140, extra: "fire tree stairMain" },
    { name: "Hành lang đông", loc: "Hành lang đông", x: 390, y: 40, w: 70, h: 220, vertical: true, extra: "cabinet stairBack" },
    { name: "Thư phòng", loc: "Thư phòng", x: 460, y: 40, w: 200, h: 175, extra: "clock safe desk window" },
    { name: "Phòng ăn", x: 40, y: 180, w: 170, h: 120, extra: "table" },
    { name: "Bếp", loc: "Bếp", x: 210, y: 180, w: 180, h: 120, extra: "backdoor" },
    { name: "Phòng chú Tư", loc: "Phòng Tư", x: 210, y: 300, w: 100, h: 70, small: true },
    { name: "Nhà kho", loc: "Nhà kho", x: 310, y: 300, w: 80, h: 70, small: true },
  ];
  const F2 = [
    { name: "Phòng Quân", loc: "Phòng Quân", x: 130, y: 40, w: 130, h: 95 },
    { name: "Phòng ông bà (bà Lan)", short: "Phòng bà Lan", loc: "Phòng Lan", x: 260, y: 40, w: 130, h: 95, extra: "doorS" },
    { name: "Hành lang tầng 2", loc: "Hành lang tầng 2", x: 130, y: 135, w: 330, h: 45, corridor: true },
    { name: "Phòng khách (BS Hiền)", short: "Phòng BS Hiền", loc: "Phòng Hiền", x: 260, y: 180, w: 130, h: 100, extra: "doorN" },
    { name: "Cầu thang", x: 130, y: 180, w: 130, h: 100, extra: "stairs" },
    { name: "Đầu cầu thang phụ", x: 390, y: 180, w: 70, h: 100, small: true, extra: "stairs" },
  ];
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function stairs(x, y, w, h) {
    let s = ""; const n = 6;
    for (let i = 1; i < n; i++) s += '<line x1="' + (x + 6) + '" y1="' + (y + (h * i) / n) + '" x2="' + (x + w - 6) + '" y2="' + (y + (h * i) / n) + '" class="thin"/>';
    return s;
  }
  function extras(r) {
    const e = r.extra || "", out = [];
    const { x, y, w, h } = r;
    if (e.includes("fire")) out.push('<rect x="' + (x + w / 2 - 22) + '" y="' + (y + 2) + '" width="44" height="10" class="obj"/><text x="' + (x + w / 2) + '" y="' + (y + 24) + '" class="note">lò sưởi</text>');
    if (e.includes("tree")) out.push('<path d="M' + (x + 22) + " " + (y + 108) + " l10 -24 l10 24 z M" + (x + 25) + " " + (y + 96) + ' l7 -16 l7 16 z" class="tree"/>');
    if (e.includes("stairMain")) out.push('<rect x="' + (x + w - 52) + '" y="' + (y + h - 50) + '" width="46" height="44" class="obj-l"/>' + stairs(x + w - 52, y + h - 50, 46, 44) + '<text x="' + (x + w - 29) + '" y="' + (y + h - 54) + '" class="note">cầu thang chính</text>');
    if (e.includes("cabinet")) out.push('<rect x="' + (x + w - 14) + '" y="' + (y + 72) + '" width="10" height="50" class="obj"/><text x="' + (x + w / 2 - 4) + '" y="' + (y + 100) + '" class="note">tủ kính</text>');
    if (e.includes("stairBack")) out.push('<rect x="' + (x + 6) + '" y="' + (y + h - 56) + '" width="' + (w - 12) + '" height="50" class="obj-l"/>' + stairs(x + 6, y + h - 56, w - 12, 50) + '<text x="' + (x + w / 2) + '" y="' + (y + h - 60) + '" class="note">thang phụ</text>');
    if (e.includes("clock")) out.push('<rect x="' + (x + 10) + '" y="' + (y + 8) + '" width="14" height="34" class="obj"/><text x="' + (x + 30) + '" y="' + (y + 28) + '" class="note" text-anchor="start">đồng hồ</text>');
    if (e.includes("safe")) out.push('<rect x="' + (x + w - 34) + '" y="' + (y + 8) + '" width="26" height="24" class="obj"/><text x="' + (x + w - 40) + '" y="' + (y + 24) + '" class="note" text-anchor="end">két sắt</text>');
    if (e.includes("desk")) out.push('<rect x="' + (x + w / 2 - 36) + '" y="' + (y + h / 2 + 22) + '" width="72" height="26" class="obj-l"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 39) + '" class="note">bàn</text>');
    if (e.includes("window")) out.push('<line x1="' + (x + w - 80) + '" y1="' + (y + h) + '" x2="' + (x + w - 30) + '" y2="' + (y + h) + '" class="win"/><text x="' + (x + w - 55) + '" y="' + (y + h + 14) + '" class="note">cửa sổ</text>');
    if (e.includes("table")) out.push('<rect x="' + (x + 30) + '" y="' + (y + 52) + '" width="' + (w - 60) + '" height="24" rx="10" class="obj-l"/>');
    if (e.includes("backdoor")) out.push('<line x1="' + (x + w - 60) + '" y1="' + (y + h) + '" x2="' + (x + w - 30) + '" y2="' + (y + h) + '" class="door"/><text x="' + (x + w - 45) + '" y="' + (y + h - 6) + '" class="note">cửa sau</text>');
    if (e.includes("doorS")) out.push('<line x1="' + (x + w - 34) + '" y1="' + (y + h) + '" x2="' + (x + w - 12) + '" y2="' + (y + h) + '" class="door"/>');
    if (e.includes("doorN")) out.push('<line x1="' + (x + w - 34) + '" y1="' + y + '" x2="' + (x + w - 12) + '" y2="' + y + '" class="door"/>');
    if (e.includes("stairs")) out.push(stairs(x + 8, y + h * 0.52, w - 16, h * 0.44));
    return out.join("");
  }

  // opts.state: { [loc]: "open" | "empty" | "blocked" } — vẽ phòng lục soát được thành nút bấm
  function room(r, opts) {
    const st = r.loc && opts.state ? opts.state[r.loc] : null;
    const cls = "room" + (r.corridor ? " corr" : "") + (st ? " " + st : "");
    const label = r.short && r.w < 140 ? r.short : r.name;
    const ty = r.vertical ? r.y + 22 : r.extra && /stairs/.test(r.extra) ? r.y + r.h * 0.35 : r.small ? r.y + r.h / 2 + 4 : r.corridor ? r.y + r.h / 2 + 5 : r.y + r.h / 2 - (r.extra && /desk|stairMain/.test(r.extra) ? 14 : 0);
    let g = '<g class="' + cls + '"' + (st === "open" ? ' data-act="search" data-loc="' + esc(r.loc) + '" tabindex="0" role="button" aria-label="Lục soát ' + esc(r.loc) + '"' : "") + ">";
    g += '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" class="box"/>';
    g += extras(r);
    if (r.vertical) g += '<text x="' + (r.x + r.w / 2) + '" y="' + ty + '" class="lbl sm">Hành lang</text><text x="' + (r.x + r.w / 2) + '" y="' + (ty + 16) + '" class="lbl sm">đông</text>';
    else g += '<text x="' + (r.x + r.w / 2) + '" y="' + ty + '" class="lbl' + (r.small ? " sm" : "") + '">' + esc(label) + "</text>";
    if (st && opts.left && opts.left[r.loc] != null && st !== "blocked") g += '<text x="' + (r.x + r.w / 2) + '" y="' + (ty + (r.vertical ? 34 : 17)) + '" class="cnt">' + (opts.left[r.loc] ? "còn " + opts.left[r.loc] + " thứ" : "đã lục sạch") + "</text>";
    if (st === "blocked") g += '<text x="' + (r.x + r.w / 2) + '" y="' + (ty + 15) + '" class="cnt">phòng của bạn</text>';
    return g + "</g>";
  }

  function floor1(opts) {
    const st = opts.state || {}, gst = st["Vườn"] || "";
    let s = '<svg viewBox="0 0 760 420" class="map" role="img" aria-label="Sơ đồ tầng 1">';
    // vườn
    s += '<g class="room garden' + (gst ? " " + gst : "") + '"' + (gst === "open" ? ' data-act="search" data-loc="Vườn" tabindex="0" role="button"' : "") + '>' +
      '<path d="M400 225 H740 V410 H400 Z" class="box"/>' +
      '<text x="560" y="300" class="lbl">Vườn</text>' + (gst && opts.left ? '<text x="560" y="315" class="cnt">' + (opts.left["Vườn"] ? "còn " + opts.left["Vườn"] + " thứ" : "đã lục sạch") + "</text>" : "") +
      '<circle cx="430" cy="380" r="9" class="tree"/><circle cx="455" cy="395" r="7" class="tree"/><circle cx="720" cy="245" r="9" class="tree"/>' +
      '<rect x="640" y="335" width="90" height="62" class="obj-l"/><text x="685" y="362" class="note">nhà xe</text><text x="685" y="376" class="note">máy phát điện</text>' +
      '<line x1="520" y1="410" x2="560" y2="410" class="gate"/><text x="540" y="404" class="note">cổng sau</text></g>';
    F1.forEach((r) => (s += room(r, opts)));
    s += '<text x="40" y="26" class="flr">TẦNG 1</text><text x="740" y="26" class="compass" text-anchor="end">↑ Bắc</text>';
    return s + "</svg>";
  }
  function floor2(opts) {
    let s = '<svg viewBox="0 0 590 300" class="map" role="img" aria-label="Sơ đồ tầng 2">';
    // vị trí cửa phòng và đầu cầu thang phụ là manh mối (thẻ Hành lang tầng 2): chỉ vẽ khi thẻ đó đã lộ
    F2.forEach((r) => {
      if (!opts.detail2 && r.name === "Đầu cầu thang phụ") return;
      s += room(opts.detail2 ? r : Object.assign({}, r, { extra: (r.extra || "").replace(/door[NS]/g, "") }), opts);
    });
    if (!opts.detail2) s += '<rect x="390" y="135" width="70" height="145" class="unk"/><text x="425" y="210" class="note">?</text>';
    s += '<text x="130" y="26" class="flr">TẦNG 2</text>';
    return s + "</svg>";
  }
  // ---- sơ đồ riêng cho vụ Lời ru trăng khuyết (Khu xưởng + Khu nhà cổ) ----
  const TK1 = [
    { name: "Khu lò nung", loc: "Lò", x: 40, y: 40, w: 250, h: 185, extra: "kiln deskN shelf" },
    { name: "Văn phòng", loc: "Văn phòng", x: 40, y: 225, w: 250, h: 140, extra: "desk files doorE" },
    { name: "Hành lang", loc: "Hành lang", x: 290, y: 40, w: 120, h: 325, corridor: true, extra: "cam wallclock doorE2" },
  ];
  const TK2 = [
    { name: "Nhà cổ (Gian chính · Phòng ăn)", short: "Nhà cổ", loc: "Nhà cổ", x: 40, y: 40, w: 520, h: 135, extra: "altar dinnerT kitchen" },
    { name: "Phòng Đăng", loc: "Phòng Đăng", x: 40, y: 175, w: 173, h: 115, extra: "doorN pc" },
    { name: "Phòng Duy", loc: "Phòng Duy", x: 213, y: 175, w: 174, h: 115, extra: "doorN easel" },
    { name: "Phòng Nguyệt", loc: "Phòng Nguyệt", x: 387, y: 175, w: 173, h: 115, extra: "doorN dresser" },
  ];
  function tkExtras(r) {
    const e = r.extra || "", out = [], { x, y, w, h } = r;
    if (e.includes("kiln")) out.push('<rect x="' + (x + 14) + '" y="' + (y + 14) + '" width="76" height="58" rx="22" class="obj"/><text x="' + (x + 52) + '" y="' + (y + 47) + '" class="note" style="fill:#f5e6cf">lò gốm</text>');
    if (e.includes("deskN")) out.push('<rect x="' + (x + w - 74) + '" y="' + (y + 14) + '" width="60" height="24" class="obj-l"/><text x="' + (x + w - 44) + '" y="' + (y + 30) + '" class="note">sổ canh lò</text>');
    if (e.includes("shelf")) out.push('<rect x="' + (x + 14) + '" y="' + (y + h - 22) + '" width="92" height="12" class="obj"/><text x="' + (x + 60) + '" y="' + (y + h - 26) + '" class="note">kệ phôi gốm</text>');
    if (e.includes("desk") && !e.includes("deskN")) out.push('<rect x="' + (x + w / 2 - 42) + '" y="' + (y + h - 42) + '" width="84" height="26" class="obj-l"/><text x="' + (x + w / 2) + '" y="' + (y + h - 25) + '" class="note">bàn ông Minh</text>');
    if (e.includes("files")) out.push('<rect x="' + (x + 12) + '" y="' + (y + 14) + '" width="16" height="46" class="obj"/><text x="' + (x + 34) + '" y="' + (y + 40) + '" class="note" text-anchor="start">tủ hồ sơ</text>');
    if (e.includes("doorE")) out.push('<line x1="' + (x + w) + '" y1="' + (y + 24) + '" x2="' + (x + w) + '" y2="' + (y + 52) + '" class="door"/>');
    if (e.includes("cam")) out.push('<circle cx="' + (x + 22) + '" cy="' + (y + 24) + '" r="6" class="obj"/><path d="M' + (x + 28) + " " + (y + 24) + ' l22 -10 v20 z" class="obj-l"/><text x="' + (x + w / 2) + '" y="' + (y + 48) + '" class="note">camera</text>');
    if (e.includes("wallclock")) out.push('<circle cx="' + (x + w / 2) + '" cy="' + (y + h - 56) + '" r="10" class="obj-l"/><line x1="' + (x + w / 2) + '" y1="' + (y + h - 56) + '" x2="' + (x + w / 2) + '" y2="' + (y + h - 63) + '" class="thin"/><line x1="' + (x + w / 2) + '" y1="' + (y + h - 56) + '" x2="' + (x + w / 2 + 5) + '" y2="' + (y + h - 56) + '" class="thin"/><text x="' + (x + w / 2) + '" y="' + (y + h - 34) + '" class="note">đồng hồ</text>');
    if (e.includes("doorE2")) out.push('<line x1="' + (x + w) + '" y1="' + (y + h / 2 - 18) + '" x2="' + (x + w) + '" y2="' + (y + h / 2 + 18) + '" class="door"/><text x="' + (x + w - 8) + '" y="' + (y + h / 2 + 32) + '" class="note" text-anchor="end">cửa ra bể</text>');
    if (e.includes("altar")) out.push('<rect x="' + (x + w / 2 - 54) + '" y="' + (y + 8) + '" width="108" height="16" class="obj"/><text x="' + (x + w / 2) + '" y="' + (y + 36) + '" class="note">bàn thờ tổ</text>');
    if (e.includes("dinnerT")) out.push('<rect x="' + (x + w / 2 - 58) + '" y="' + (y + h - 38) + '" width="116" height="24" rx="8" class="obj-l"/><text x="' + (x + w / 2) + '" y="' + (y + h - 22) + '" class="note">mâm cơm canh lò</text>');
    if (e.includes("kitchen")) out.push('<rect x="' + (x + 14) + '" y="' + (y + 14) + '" width="78" height="44" class="obj-l"/><text x="' + (x + 53) + '" y="' + (y + 40) + '" class="note">bếp sau</text>');
    if (e.includes("doorN")) out.push('<line x1="' + (x + w / 2 - 14) + '" y1="' + y + '" x2="' + (x + w / 2 + 14) + '" y2="' + y + '" class="door"/>');
    if (e.includes("pc")) out.push('<rect x="' + (x + 14) + '" y="' + (y + h - 28) + '" width="56" height="16" class="obj-l"/><text x="' + (x + 42) + '" y="' + (y + h - 32) + '" class="note">bàn làm việc</text>');
    if (e.includes("easel")) out.push('<rect x="' + (x + w - 68) + '" y="' + (y + h - 28) + '" width="54" height="16" class="obj-l"/><text x="' + (x + w - 41) + '" y="' + (y + h - 32) + '" class="note">góc vẽ tranh</text>');
    if (e.includes("dresser")) out.push('<rect x="' + (x + w - 64) + '" y="' + (y + h - 28) + '" width="50" height="16" class="obj-l"/><text x="' + (x + w - 39) + '" y="' + (y + h - 32) + '" class="note">tủ gỗ</text>');
    return out.join("");
  }
  function tkRoom(r, opts) {
    const st = r.loc && opts.state ? opts.state[r.loc] : null;
    const cls = "room" + (r.corridor ? " corr" : "") + (st ? " " + st : "");
    const ty = r.loc === "Lò" ? r.y + 104 : r.loc === "Nhà cổ" ? r.y + 72 : r.y + r.h / 2 - 4;
    let g = '<g class="' + cls + '"' + (st === "open" ? ' data-act="search" data-loc="' + esc(r.loc) + '" tabindex="0" role="button" aria-label="Lục soát ' + esc(r.loc) + '"' : "") + ">";
    g += '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" class="box"/>';
    g += tkExtras(r);
    g += '<text x="' + (r.x + r.w / 2) + '" y="' + ty + '" class="lbl' + (r.w < 160 ? " sm" : "") + '">' + esc(r.name) + "</text>";
    if (st && opts.left && opts.left[r.loc] != null && st !== "blocked") g += '<text x="' + (r.x + r.w / 2) + '" y="' + (ty + 18) + '" class="cnt">' + (opts.left[r.loc] ? "còn " + opts.left[r.loc] + " thứ" : "đã lục sạch") + "</text>";
    if (st === "blocked") g += '<text x="' + (r.x + r.w / 2) + '" y="' + (ty + 16) + '" class="cnt">phòng của bạn</text>';
    return g + "</g>";
  }
  function tkWorkshop(opts) {
    const st = opts.state || {}, bst = st["Bể lọc"] || "";
    let s = '<svg viewBox="0 0 760 405" class="map" role="img" aria-label="Sơ đồ khu xưởng gốm">';
    // khu sân sau + bể lọc đất (hiện trường)
    s += '<g class="room garden' + (bst ? " " + bst : "") + '"' + (bst === "open" ? ' data-act="search" data-loc="Bể lọc" tabindex="0" role="button" aria-label="Lục soát Bể lọc"' : "") + '>' +
      '<rect x="425" y="40" width="295" height="325" class="box"/>' +
      '<rect x="470" y="96" width="205" height="122" rx="6" class="obj-l" style="fill:rgba(74,123,176,0.16);stroke:#4a7bb0"/>' +
      '<rect x="454" y="132" width="16" height="52" class="obj"/>' +
      '<text x="572" y="152" class="lbl">Bể lọc đất</text>' +
      (bst && opts.left ? '<text x="572" y="172" class="cnt">' + (opts.left["Bể lọc"] ? "còn " + opts.left["Bể lọc"] + " thứ" : "đã lục sạch") + "</text>" : '<text x="572" y="172" class="note">bậc bể · hiện trường</text>') +
      '<text x="572" y="242" class="note">sân sau · mái hiên mưa</text>' +
      '<circle cx="460" cy="330" r="10" class="tree"/><circle cx="690" cy="70" r="9" class="tree"/><circle cx="685" cy="330" r="11" class="tree"/>' +
      '<line x1="550" y1="365" x2="605" y2="365" class="gate"/><text x="577" y="357" class="note">cửa phụ (khóa)</text></g>';
    TK1.forEach((r) => (s += tkRoom(r, opts)));
    s += '<text x="40" y="26" class="flr">KHU XƯỞNG GỐM</text><text x="720" y="26" class="compass" text-anchor="end">Làng gốm Bát Tràng</text>';
    return s + "</svg>";
  }
  function tkHouse(opts) {
    let s = '<svg viewBox="0 0 600 320" class="map" role="img" aria-label="Sơ đồ khu nhà cổ">';
    TK2.forEach((r) => (s += tkRoom(r, opts)));
    s += '<text x="40" y="26" class="flr">KHU NHÀ CỔ</text><text x="560" y="26" class="compass" text-anchor="end">Phía sau xưởng</text>';
    return s + "</svg>";
  }
  // ---- sơ đồ chung cho vụ án khác: lưới ô phòng theo từng tầng/khu ----
  // CASE.map = { floors: [ { name: "Tầng 1", rooms: [ { name: "Phòng khách", loc: "Phòng khách" }, "Bếp", ... ] } ] }
  // không khai báo thì tự lấy mọi địa điểm lục soát làm một khu.
  function genericFloors(C) {
    if (C.map && C.map.floors) return C.map.floors;
    const seen = []; ["r1", "r2"].forEach((r) => ((C.locations || {})[r] || []).forEach((l) => { if (!seen.includes(l)) seen.push(l); }));
    return [{ name: "Hiện trường", rooms: seen }];
  }
  function genericFloor(f, opts) {
    const rooms = f.rooms.map((r) => (typeof r === "string" ? { name: r, loc: r } : Object.assign({ loc: r.name }, r)));
    const cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(rooms.length)))), W = 170, H = 110, P = 20;
    const rows = Math.ceil(rooms.length / cols), vw = P * 2 + cols * W, vh = 40 + rows * H + P;
    let s = '<svg viewBox="0 0 ' + vw + " " + vh + '" class="map" role="img" aria-label="' + esc(f.name) + '">';
    rooms.forEach((r, i) => {
      s += room(Object.assign({}, r, { x: P + (i % cols) * W, y: 40 + Math.floor(i / cols) * H, w: W, h: H, small: false, extra: "" }), opts);
    });
    s += '<text x="' + P + '" y="26" class="flr">' + esc(String(f.name).toUpperCase()) + "</text>";
    return s + "</svg>";
  }
  function html(opts) {
    opts = opts || {};
    const C = window.KBS_ACTIVE_CASE;
    if (C && C.id === "trang-khuyet") {
      return '<div class="maps"><div class="map-wrap">' + tkWorkshop(opts) + '</div><div class="map-wrap">' + tkHouse(opts) + "</div></div>" +
        '<div class="map-legend"><span><i class="sw room-sw"></i>Phòng</span>' + (opts.state ? '<span><i class="sw open-sw"></i>Bấm để lục soát</span><span><i class="sw empty-sw"></i>Đã lục sạch</span>' : "") + '<span class="dim">Xưởng gốm nối với bể lọc đất qua hành lang có camera</span></div>';
    }
    if (C && C.map !== "hoa-su") {
      return '<div class="maps">' + genericFloors(C).map((f) => '<div class="map-wrap">' + genericFloor(f, opts) + "</div>").join("") + "</div>" +
        '<div class="map-legend"><span><i class="sw room-sw"></i>Phòng</span>' + (opts.state ? '<span><i class="sw open-sw"></i>Bấm để lục soát</span><span><i class="sw empty-sw"></i>Đã lục sạch</span>' : "") + "</div>";
    }
    return '<div class="maps"><div class="map-wrap">' + floor1(opts) + '</div><div class="map-wrap">' + floor2(opts) + "</div></div>" +
      '<div class="map-legend"><span><i class="sw room-sw"></i>Phòng</span>' + (opts.state ? '<span><i class="sw open-sw"></i>Bấm để lục soát</span><span><i class="sw empty-sw"></i>Đã lục sạch</span>' : "") + '<span class="dim">Chi tiết tầng 2 sẽ rõ hơn khi tìm được manh mối</span></div>';
  }
  window.KbsMap = { html };
})();
