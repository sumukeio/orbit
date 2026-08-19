window.PO = window.PO || {};

PO.orbitGame = (() => {
  let active = false;
  let peer = null;
  let conn = null;
  let role = "alpha";
  let local = { x: 0.28, y: 0.5, vx: 0, vy: 0 };
  let remote = { x: 0.72, y: 0.5, vx: 0, vy: 0 };
  let mouse = { x: 0.28, y: 0.5 };
  let wind = { x: 0, y: 0, tx: 0, ty: 0, t: 0 };
  let align = 0;
  let bursted = false;
  let target = { x: 0.5, y: 0.5, p: 0 };
  let status = "idle";
  let selfId = "";

  function physics(p, targetX, targetY, dt) {
    const stiff = 14;
    const damp = 7.2;
    const ax = stiff * (targetX - p.x) - damp * p.vx + wind.x;
    const ay = stiff * (targetY - p.y) - damp * p.vy + wind.y;
    p.vx += ax * dt;
    p.vy += ay * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = Math.min(0.96, Math.max(0.04, p.x));
    p.y = Math.min(0.94, Math.max(0.08, p.y));
  }

  function distPx(nx, ny, w, h) {
    const cx = target.x * w;
    const cy = target.y * h;
    return Math.hypot(nx * w - cx, ny * h - cy);
  }

  function send() {
    if (!conn || !conn.open) return;
    conn.send({ t: "p", x: local.x, y: local.y, mx: mouse.x, my: mouse.y });
  }

  function onData(d) {
    if (!d) return;
    if (d.t === "p") {
      remote.x = d.x;
      remote.y = d.y;
    }
    if (d.t === "burst") {
      triggerBurst(false);
    }
    if (d.t === "hello") {
      status = "linked";
      PO.ui.setStatus("LINK ESTABLISHED");
    }
  }

  function triggerBurst(propagate) {
    if (bursted) return;
    bursted = true;
    PO.engine.setFrozen(true);
    setTimeout(() => {
      PO.engine.setFrozen(false);
      PO.engine.burstReverse(4200);
      PO.ui.showReport();
    }, 400);
    if (propagate && conn && conn.open) conn.send({ t: "burst" });
  }

  function wire(c) {
    conn = c;
    c.on("data", onData);
    c.on("open", () => {
      status = "linked";
      PO.ui.setStatus("LINK ESTABLISHED");
      c.send({ t: "hello", role });
    });
    c.on("close", () => {
      status = "drop";
      PO.ui.setStatus("LINK DROP");
    });
    c.on("error", () => PO.ui.setStatus("LINK ERR"));
  }

  PO.engine.onDraw(({ ctx, w, h, dt, pointer }) => {
    if (!active) return;
    mouse.x = pointer.x / w;
    mouse.y = pointer.y / h;
    wind.t -= dt;
    if (wind.t <= 0) {
      wind.t = 0.85 + Math.random() * 0.5;
      wind.tx = (Math.random() - 0.5) * 1.15;
      wind.ty = (Math.random() - 0.5) * 1.15;
    }
    wind.x += (wind.tx - wind.x) * dt * 2.4;
    wind.y += (wind.ty - wind.y) * dt * 2.4;
    target.p += dt * 0.35;
    target.x = 0.5 + Math.sin(target.p) * 0.012;
    target.y = 0.5 + Math.cos(target.p * 0.8) * 0.01;

    physics(local, mouse.x, mouse.y, dt);
    send();

    const cx = target.x * w;
    const cy = target.y * h;
    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const da = distPx(role === "alpha" ? local.x : remote.x, role === "alpha" ? local.y : remote.y, w, h);
    const db = distPx(role === "beta" ? local.x : remote.x, role === "beta" ? local.y : remote.y, w, h);
    const aIn = da < 15;
    const bIn = db < 15;
    const both = aIn && bIn && status === "linked";
    if (both && !bursted) {
      align += dt;
      if (align >= 3) triggerBurst(true);
    } else if (!bursted) {
      align = Math.max(0, align - dt * 1.8);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(cx, cy, 28, -Math.PI / 2, -Math.PI / 2 + (Math.min(3, align) / 3) * Math.PI * 2);
    ctx.stroke();

    function core(p, label) {
      const x = p.x * w;
      const y = p.y * h;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
      g.addColorStop(0, "rgba(255,255,255,0.9)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "10px IBM Plex Mono, monospace";
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillText(label, x + 10, y - 10);
    }

    if (role === "alpha") {
      core(local, "α");
      core(remote, "β");
    } else {
      core(remote, "α");
      core(local, "β");
    }

    ctx.font = "10px IBM Plex Mono, monospace";
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillText(`ALIGN ${align.toFixed(2)}s  WIND ${wind.x.toFixed(2)},${wind.y.toFixed(2)}`, 28, h - 28);
  });

  return {
    get active() {
      return active;
    },
    async host() {
      this.stop();
      active = true;
      role = "alpha";
      bursted = false;
      align = 0;
      local = { x: 0.32, y: 0.5, vx: 0, vy: 0 };
      remote = { x: 0.68, y: 0.5, vx: 0, vy: 0 };
      PO.boxes.setEnabled(false);
      PO.starmap.off();
      status = "wait";
      PO.ui.setStatus("AWAITING β");
      peer = new Peer();
      peer.on("open", (id) => {
        selfId = id;
        const url = `${location.origin}${location.pathname}${location.search}#orbit=${id}`;
        history.replaceState(null, "", `#orbit=${id}`);
        PO.ui.copy(url);
        PO.ui.setHint("对接链接已复制 · 等待 β 星接入");
      });
      peer.on("connection", wire);
      peer.on("error", (e) => PO.ui.setStatus(String(e.type || "PEER ERR")));
    },
    isSelf(id) {
      return !!id && id === selfId;
    },
    async join(id) {
      if (this.isSelf(id) || (active && role === "alpha" && selfId === id)) return;
      this.stop();
      active = true;
      role = "beta";
      bursted = false;
      align = 0;
      local = { x: 0.68, y: 0.5, vx: 0, vy: 0 };
      remote = { x: 0.32, y: 0.5, vx: 0, vy: 0 };
      PO.boxes.setEnabled(false);
      PO.starmap.off();
      status = "dial";
      PO.ui.setStatus("DIALING α");
      peer = new Peer();
      peer.on("open", () => {
        const c = peer.connect(id, { reliable: true });
        wire(c);
      });
      peer.on("error", (e) => PO.ui.setStatus(String(e.type || "PEER ERR")));
    },
    stop() {
      active = false;
      bursted = false;
      selfId = "";
      try {
        conn && conn.close();
      } catch (_) {}
      try {
        peer && peer.destroy();
      } catch (_) {}
      conn = null;
      peer = null;
    },
  };
})();
