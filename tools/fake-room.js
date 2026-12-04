// Giả lập capability "room" của Artifact bằng BroadcastChannel (chỉ để thử nghiệm cục bộ)
(function () {
  const me = Math.random().toString(36).slice(2, 10);
  function join(name) {
    const bc = new BroadcastChannel("fr-" + name), subs = {}, peerSubs = [];
    bc.onmessage = (e) => { const m = e.data; (subs[m.topic] || []).forEach((f) => f(Object.assign({ isMe: false, sameTab: false, kind: "viewer", guest: false, by: null }, m))); };
    return Promise.resolve({
      name,
      emit(topic, data) { if (JSON.stringify(data).length > 4096) return Promise.reject({ code: "invalid_argument" }); const m = { topic, data, peer: me }; bc.postMessage(m); (subs[topic] || []).forEach((f) => f(Object.assign({ isMe: true, sameTab: true }, m))); return Promise.resolve(); },
      on(topic, fn) { (subs[topic] = subs[topic] || []).push(fn); return () => {}; },
      onPeers(fn) { peerSubs.push(fn); return () => {}; },
      onConnection(fn) { setTimeout(() => fn(true), 50); return () => {}; },
      connected() { return true; },
      peers() { return []; },
      leave() { bc.close(); return Promise.resolve(); },
    });
  }
  window.claude = { use: async (n) => (n === "room" ? { join } : null) };
})();
