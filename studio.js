// Phòng thu: tạo toàn bộ file giọng đọc cho một vụ án bằng Azure Speech (giọng thần kinh tiếng Việt).
// Mã Azure chỉ dùng trong trình duyệt của bạn, không gửi đi đâu khác và không lưu lên web.
(function () {
  const $ = (s) => document.querySelector(s);
  const CASE = window.KBS_CASES["hoa-su"];
  const MALE = "vi-VN-NamMinhNeural", FEMALE = "vi-VN-HoaiMyNeural";
  // tâm trạng câu -> tốc độ, cao độ, âm lượng, nghỉ giữa các câu
  const MOOD = {
    calm: { rate: "-8%", pitch: "-2%", vol: "+0%", gap: 450 },
    slow: { rate: "-18%", pitch: "-6%", vol: "+0%", gap: 700 },
    tense: { rate: "-2%", pitch: "+0%", vol: "+0%", gap: 300 },
    shock: { rate: "+6%", pitch: "+6%", vol: "+10%", gap: 200 },
    whisper: { rate: "-25%", pitch: "-10%", vol: "-15%", gap: 900 },
    old: { rate: "-22%", pitch: "-18%", vol: "+0%", gap: 650 },
  };
  const CHAR = { NV1: [MALE, "-4%", "+0%"], NV2: [FEMALE, "-6%", "-3%"], NV3: [MALE, "-10%", "-9%"], NV4: [FEMALE, "-4%", "+3%"], NV5: [MALE, "-10%", "-7%"] };

  function jobs() {
    const J = [];
    const narr = (id, text, mood) => J.push({ id, text, voice: MALE, mood: mood || "calm" });
    Object.keys(CASE.narration).forEach((k) => CASE.narration[k].forEach((l) => { if (l.say) narr(l.audio, l.say, l.mood); }));
    CASE.solution.epilogue.forEach((e) => narr(e.audio, e.say, e.mood));
    CASE.hints.forEach((h, i) => narr("hint-" + i, "Quản trò gợi ý. " + h, "whisper"));
    CASE.characters.forEach((c) => {
      narr("call-intros-" + c.id, "Mời " + c.name + ". Hãy tự giới thiệu, và khai mình đã ở đâu.", "tense");
      narr("call-final-" + c.id, "Mời " + c.name + ". Một phút, để nói kết luận của mình.", "tense");
      const [v, r, p] = CHAR[c.id];
      c.story.forEach((para, i) => J.push({ id: "story-" + c.id + "-" + i, text: para, voice: v, mood: "calm", rate: r, pitch: p, group: "story" }));
    });
    narr("spot-done", "Mọi người đã nói xong. Giờ là thảo luận tự do.", "calm");
    narr("welcome", "Chào mừng đến biệt thự Hoa Sứ. Đêm nay... sẽ có người phải chết.", "whisper");
    return J;
  }

  const xml = (s) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));
  function ssml(j) {
    const m = MOOD[j.mood] || MOOD.calm;
    // ngắt nghỉ: "..." thành khoảng lặng dài, hết câu nghỉ theo tâm trạng
    const body = xml(j.text)
      .replace(/\.\.\.\s*/g, '<break time="' + (m.gap + 500) + 'ms"/>')
      .replace(/([.!?])\s+/g, '$1<break time="' + m.gap + 'ms"/>')
      .replace(/:\s+/g, ':<break time="300ms"/>');
    return "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='vi-VN'><voice name='" + j.voice + "'>" +
      "<prosody rate='" + (j.rate || m.rate) + "' pitch='" + (j.pitch || m.pitch) + "' volume='" + m.vol + "'>" + body + "</prosody></voice></speak>";
  }
  async function sig(j) {
    const h = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(ssml(j)));
    return [...new Uint8Array(h)].slice(0, 6).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function synth(j, key, region) {
    const r = await fetch("https://" + region + ".tts.speech.microsoft.com/cognitiveservices/v1", {
      method: "POST",
      headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3" },
      body: ssml(j),
    });
    if (r.status === 401) throw new Error("Mã Azure không đúng hoặc sai vùng (region).");
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 3000)); return synth(j, key, region); }
    if (!r.ok) throw new Error("Azure trả lỗi " + r.status);
    return r.blob();
  }

  const results = {};
  let all = jobs();
  function renderList() {
    const inc = $("#incStory").checked;
    const list = all.filter((j) => inc || j.group !== "story");
    $("#count").textContent = list.length + " câu, khoảng " + list.reduce((a, j) => a + j.text.length, 0).toLocaleString("vi-VN") + " ký tự";
    $("#list").innerHTML = list.map((j) => '<div class="row" id="r-' + j.id + '"><span class="st">' + (results[j.id] ? "✓" : "·") + '</span><b>' + j.id + '</b><span class="mood">' + j.mood + "</span><span class=t></span>" +
      '<button data-play="' + j.id + '" ' + (results[j.id] ? "" : "disabled") + ">▶</button></div>").join("");
    list.forEach((j) => { document.querySelector("#r-" + CSS.escape(j.id) + " .t").textContent = j.text; });
    return list;
  }
  $("#incStory").onchange = renderList;
  $("#list").onclick = (e) => {
    const b = e.target.closest("[data-play]"); if (!b) return;
    new Audio(URL.createObjectURL(results[b.dataset.play].blob)).play();
  };
  try { $("#region").value = localStorage.getItem("kbs-az-region") || "southeastasia"; } catch (e) {}

  $("#go").onclick = async () => {
    const key = $("#key").value.trim(), region = $("#region").value.trim();
    if (!key || !region) { $("#msg").textContent = "Dán mã (KEY 1) và vùng (Location/Region) của Azure vào trước."; return; }
    try { localStorage.setItem("kbs-az-region", region); } catch (e) {}
    const list = renderList(); $("#go").disabled = true; $("#msg").textContent = "Đang thu…";
    let done = 0, failed = 0, q = list.slice();
    const worker = async () => {
      while (q.length) {
        const j = q.shift();
        try { results[j.id] = { blob: await synth(j, key, region), sig: await sig(j) }; }
        catch (err) { failed++; $("#msg").textContent = err.message; if (/không đúng/.test(err.message)) { q = []; } }
        done++; $("#bar").style.width = (done / list.length) * 100 + "%";
        const row = document.getElementById("r-" + j.id);
        if (row) { row.querySelector(".st").textContent = results[j.id] ? "✓" : "✕"; row.querySelector("button").disabled = !results[j.id]; }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    $("#go").disabled = false;
    const ok = list.filter((j) => results[j.id]).length;
    $("#msg").textContent = "Đã thu " + ok + "/" + list.length + " câu." + (failed ? " Có " + failed + " câu lỗi, bấm Thu lại để thử lại." : " Nghe thử rồi bấm Tải về.");
    $("#zip").disabled = !ok;
  };

  $("#zip").onclick = async () => {
    const zip = new JSZip(), dir = zip.folder("audio").folder(CASE.id), manifest = {};
    Object.keys(results).forEach((id) => { dir.file(id + ".mp3", results[id].blob); manifest[id] = results[id].sig; });
    dir.file("manifest.json", JSON.stringify(manifest, null, 0));
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "giong-doc-" + CASE.id + ".zip"; a.click();
  };
  renderList();
})();
