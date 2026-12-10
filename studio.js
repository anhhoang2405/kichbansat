// Phòng thu: tạo toàn bộ file giọng đọc cho một vụ án bằng Azure Speech (giọng thần kinh tiếng Việt).
// Mã Azure chỉ dùng trong trình duyệt của bạn, không gửi đi đâu khác và không lưu lên web.
(function () {
  const $ = (s) => document.querySelector(s);
  const CASE = window.KBS_CASES[new URLSearchParams(location.search).get("vu") || (window.KBS_CASE_LIST || ["hoa-su"])[0]];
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
  const CHAR = { NV1: [MALE, "-4%", "+0%"], NV2: [FEMALE, "-6%", "-3%"], NV3: [MALE, "-10%", "-9%"], NV4: [FEMALE, "-4%", "+3%"], NV5: [MALE, "-10%", "-7%"], NV6: [FEMALE, "-6%", "-4%"] };
  if (CASE && CASE.title) { const h1 = $("h1"); if (h1) h1.textContent = "Phòng thu giọng đọc — " + CASE.title; document.title = "Phòng thu · " + CASE.title; }

  // ?bien=VIP: chỉ thu các câu riêng của bản biến thể (phòng VIP), các câu chung dùng lại file cũ
  const BIEN = new URLSearchParams(location.search).get("bien");
  if (BIEN && CASE.variants && CASE.variants[BIEN]) Object.assign(CASE, CASE.variants[BIEN]);
  function jobs() {
    if (BIEN) return jobsAll().filter((j) => j.id && j.id.toUpperCase().startsWith(BIEN.toUpperCase() + "-") && j.group !== "story");
    return jobsAll();
  }
  function jobsAll() {
    const J = [], HP = BIEN ? BIEN + "-" : "";
    const narr = (id, text, mood) => J.push({ id, text, voice: MALE, mood: mood || "calm" });
    Object.keys(CASE.narration).forEach((k) => CASE.narration[k].forEach((l) => { if (l.say) narr(l.audio, l.say, l.mood); }));
    CASE.solution.epilogue.forEach((e) => narr(e.audio, e.say, e.mood));
    CASE.hints.forEach((h, i) => narr(HP + "hint-" + i, "Quản trò gợi ý. " + h, "whisper"));
    CASE.characters.forEach((c) => {
      narr("call-intros-" + c.id, "Mời " + c.name + ". Hãy tự giới thiệu, và khai mình đã ở đâu.", "tense");
      narr("call-final-" + c.id, "Mời " + c.name + ". Một phút, để nói kết luận của mình.", "tense");
      const [v, r, p] = CHAR[c.id] || [MALE, "-4%", "+0%"];
      c.story.forEach((para, i) => J.push({ id: "story-" + c.id + "-" + i, text: para, voice: v, mood: "calm", rate: r, pitch: p, group: "story" }));
    });
    narr("spot-done", "Mọi người đã nói xong. Giờ là thảo luận tự do.", "calm");
    narr("welcome", CASE.welcome || "Chào mừng đến biệt thự Hoa Sứ. Đêm nay... sẽ có người phải chết.", "whisper");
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
  // ---------- ElevenLabs ----------
  const TAG = { whisper: "[whispers] ", shock: "[shocked] ", tense: "[tense] ", slow: "[slowly] ", old: "[weary, old voice] ", calm: "" };
  function elText(j, model) { return (model === "eleven_v3" ? (TAG[j.mood] || "") : "") + j.text; }
  async function synthEL(j, key, cfg) {
    const voice = j.voice === FEMALE ? cfg.female : j.mood === "old" ? cfg.old : cfg.male;
    const r = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voice) + "?output_format=mp3_44100_128", {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text: elText(j, cfg.model), model_id: cfg.model, language_code: "vi",
        voice_settings: cfg.model === "eleven_v3" ? { stability: 0.5 } : { stability: j.mood === "shock" ? 0.3 : 0.45, similarity_boost: 0.8, style: 0.35 } }),
    });
    if (r.status === 401) throw new Error("Mã ElevenLabs không đúng.");
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 4000)); return synthEL(j, key, cfg); }
    if (!r.ok) { let t = ""; try { t = (await r.json()).detail; t = t && (t.message || t.status || JSON.stringify(t)); } catch (e) {} throw new Error("ElevenLabs báo lỗi " + r.status + (t ? ": " + t : "")); }
    return r.blob();
  }
  async function loadVoices() {
    const key = $("#elkey").value.trim(); if (!key) { $("#msg").textContent = "Dán API key ElevenLabs trước."; return; }
    try {
      const r = await fetch("https://api.elevenlabs.io/v2/voices?page_size=100", { headers: { "xi-api-key": key } });
      if (!r.ok) throw new Error("Không đọc được danh sách giọng (" + r.status + ").");
      // gói Free chỉ được dùng giọng có sẵn (premade) qua API, giọng thư viện bị từ chối
      const vs = ((await r.json()).voices || []).sort((a, b) => (a.category === "premade" ? 0 : 1) - (b.category === "premade" ? 0 : 1));
      const opts = vs.map((v) => '<option value="' + v.voice_id + '">' + v.name.replace(/[<&]/g, "") + (v.labels && v.labels.gender ? " · " + v.labels.gender : "") + (v.labels && v.labels.language ? " · " + v.labels.language : "") + (v.category === "premade" ? "" : " · cần gói trả phí") + "</option>").join("");
      ["#vMale", "#vFemale", "#vOld"].forEach((id) => { $(id).innerHTML = opts; });
      const pick = (re) => (vs.find((v) => v.category === "premade" && re.test(JSON.stringify(v.labels || {}) + v.name)) || vs[0] || {}).voice_id;
      $("#vMale").value = pick(/male(?!.*female)/i); $("#vFemale").value = pick(/female/i); $("#vOld").value = pick(/old|deep|male/i);
      $("#voicesBox").hidden = false; $("#msg").textContent = "Đã tải " + vs.length + " giọng. Chọn giọng rồi bấm Thu giọng.";
    } catch (e) { $("#msg").textContent = e.message; }
  }
  $("#loadVoices").onclick = loadVoices;
  const prov = () => $("#prov").value;
  $("#prov").onchange = () => {
    $("#azBox").hidden = prov() !== "azure"; $("#elBox").hidden = prov() !== "el";
    $("#incStory").checked = prov() === "azure"; renderList();
  };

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
    let elCfg = null;
    if (prov() === "el") {
      if (!$("#elkey").value.trim() || !$("#vMale").value) { $("#msg").textContent = "Dán API key rồi bấm Tải danh sách giọng trước."; return; }
      elCfg = { male: $("#vMale").value, female: $("#vFemale").value, old: $("#vOld").value, model: $("#model").value };
    } else if (!key || !region) { $("#msg").textContent = "Dán mã (KEY 1) và vùng (Location/Region) của Azure vào trước."; return; }
    try { localStorage.setItem("kbs-az-region", region); } catch (e) {}
    const list = renderList(); $("#go").disabled = true; $("#msg").textContent = "Đang thu…";
    let done = 0, failed = 0, q = list.slice();
    const worker = async () => {
      while (q.length) {
        const j = q.shift();
        if (results[j.id]) { done++; $("#bar").style.width = (done / list.length) * 100 + "%"; continue; }
        try { results[j.id] = { blob: prov() === "el" ? await synthEL(j, $("#elkey").value.trim(), elCfg) : await synth(j, key, region), sig: await sig(j) + (prov() === "el" ? "e" : "") }; }
        catch (err) { failed++; $("#msg").textContent = err.message; if (/không đúng|quota|credits|limit/i.test(err.message)) { q = []; } }
        done++; $("#bar").style.width = (done / list.length) * 100 + "%";
        const row = document.getElementById("r-" + j.id);
        if (row) { row.querySelector(".st").textContent = results[j.id] ? "✓" : "✕"; row.querySelector("button").disabled = !results[j.id]; }
      }
    };
    await Promise.all(prov() === "el" ? [worker(), worker()] : [worker(), worker(), worker()]);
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
  $("#prov").onchange();
})();
