// Rift Warriors — PeerJS Direct Online Co-Op Networking
// Host online -> creates room code (e.g. RW-4821) | Join by code -> connects P2 directly!

const RiftNet = (() => {
  let peer = null;
  let conn = null;
  let role = "none"; // none | host | client
  let roomCode = "";
  let remoteState = null;
  let statusText = "Offline";
  let onStatusCb = null;
  let onRemoteCb = null;

  function setStatus(txt) {
    statusText = txt;
    if (onStatusCb) onStatusCb(txt, role, roomCode);
  }

  function hasPeerJS() {
    return typeof window !== "undefined" && typeof window.Peer !== "undefined";
  }

  function loadPeerScript(cb) {
    if (hasPeerJS()) return cb(true);
    if (typeof document === "undefined") return cb(false);
    const s = document.createElement("script");
    s.src = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
    s.async = true;
    s.onload = () => cb(true);
    s.onerror = () => cb(false);
    document.head.appendChild(s);
  }

  function bindConn(c) {
    conn = c;
    c.on("open", () => {
      setStatus(`Connected! (${roomCode})`);
    });
    c.on("data", (msg) => {
      if (msg && msg.type === "state") {
        remoteState = msg;
        if (onRemoteCb) onRemoteCb(msg);
      }
    });
    c.on("close", () => {
      conn = null;
      remoteState = null;
      setStatus("Partner disconnected.");
    });
  }

  function hostRoom() {
    disconnect();
    setStatus("Loading PeerJS...");
    loadPeerScript((ok) => {
      if (!ok) {
        setStatus("Could not load PeerJS CDN. Check your connection.");
        return;
      }
      const code = `RW-${Math.floor(1000 + Math.random() * 9000)}`;
      roomCode = code;
      role = "host";
      try {
        peer = new window.Peer(code);
        peer.on("open", () => setStatus(`Hosting room: ${code} — share this code!`));
        peer.on("connection", (c) => bindConn(c));
        peer.on("error", (err) => setStatus(`Host error: ${err.type || err.message}`));
      } catch (err) {
        setStatus("Could not open PeerJS host.");
      }
    });
  }

  function joinRoom(codeInput) {
    const clean = String(codeInput || "").trim().toUpperCase();
    if (!clean) {
      setStatus("Enter a room code (e.g. RW-4821).");
      return;
    }
    disconnect();
    setStatus(`Connecting to ${clean}...`);
    loadPeerScript((ok) => {
      if (!ok) {
        setStatus("Could not load PeerJS CDN.");
        return;
      }
      roomCode = clean;
      role = "client";
      try {
        peer = new window.Peer();
        peer.on("open", () => {
          const c = peer.connect(clean);
          bindConn(c);
        });
        peer.on("error", (err) => setStatus(`Join error: ${err.type || err.message}`));
      } catch (err) {
        setStatus("Could not connect to room.");
      }
    });
  }

  function sendState(state) {
    if (conn && conn.open) {
      try {
        conn.send({ type: "state", ...state });
      } catch (_) {}
    }
  }

  function disconnect() {
    if (conn) { try { conn.close(); } catch (_) {} conn = null; }
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    role = "none";
    roomCode = "";
    remoteState = null;
  }

  function init(opts = {}) {
    onStatusCb = opts.onStatus || null;
    onRemoteCb = opts.onRemote || null;
  }

  return {
    init,
    hostRoom,
    joinRoom,
    sendState,
    disconnect,
    isConnected: () => !!(conn && conn.open),
    getRemote: () => remoteState,
    getStatus: () => statusText,
    getRoomCode: () => roomCode
  };
})();
