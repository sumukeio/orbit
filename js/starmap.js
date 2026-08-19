window.PO = window.PO || {};

PO.geom = {
  ccw(a, b, c) {
    return (c.y - a.y) * (b.x - a.x) > (b.y - a.y) * (c.x - a.x);
  },
  share(a, b, c, d) {
    return a === c || a === d || b === c || b === d;
  },
  intersectSeg(a, b, c, d) {
    if (this.share(a, b, c, d)) return false;
    return this.ccw(a, c, d) !== this.ccw(b, c, d) && this.ccw(a, b, c) !== this.ccw(a, b, d);
  },
  intersectPoint(a, b, c, d) {
    const den = (a.x - b.x) * (c.y - d.y) - (a.y - b.y) * (c.x - d.x);
    if (Math.abs(den) < 1e-8) return null;
    const t = ((a.x - c.x) * (c.y - d.y) - (a.y - c.y) * (c.x - d.x)) / den;
    return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
  },
};

PO.starmap = (() => {
  let mode = "off";
  let nodes = [];
  let edges = [];
  let home = [];
  let message = "";
  let drag = -1;
  let crossings = [];
  let solved = false;
  let shock = 0;
  let reveal = 0;
  let composeCountTarget = 5;

  function toPix(n, w, h) {
    return { x: n.x * w, y: n.y * h };
  }

  function mst(pts) {
    const n = pts.length;
    const pairs = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        pairs.push({ i, j, d: Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) });
      }
    }
    pairs.sort((a, b) => a.d - b.d);
    const p = Array.from({ length: n }, (_, i) => i);
    const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
    const e = [];
    for (const q of pairs) {
      const a = find(q.i),
        b = find(q.j);
      if (a !== b) {
        p[a] = b;
        e.push([q.i, q.j]);
      }
    }
    return e;
  }

  function crossesExisting(pts, e, i, j) {
    const a = pts[i],
      b = pts[j];
    for (const [u, v] of e) {
      if (PO.geom.intersectSeg(a, b, pts[u], pts[v])) return true;
    }
    return false;
  }

  function planarEdges(pts) {
    const e = mst(pts);
    const n = pts.length;
    const has = new Set(e.map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`)));
    const cand = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (has.has(`${i}-${j}`)) continue;
        cand.push({ i, j, d: Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) });
      }
    }
    cand.sort((a, b) => a.d - b.d);
    for (const c of cand) {
      if (e.length >= n + 1) break;
      if (!crossesExisting(pts, e, c.i, c.j)) {
        e.push([c.i, c.j]);
      }
    }
    return e;
  }

  function countCross(pts, e) {
    const hits = [];
    for (let i = 0; i < e.length; i++) {
      for (let j = i + 1; j < e.length; j++) {
        const [a, b] = e[i];
        const [c, d] = e[j];
        if (PO.geom.intersectSeg(pts[a], pts[b], pts[c], pts[d])) {
          const p = PO.geom.intersectPoint(pts[a], pts[b], pts[c], pts[d]);
          if (p) hits.push(p);
        }
      }
    }
    return hits;
  }

  function scramble(pts) {
    const out = pts.map((p) => ({
      x: 0.18 + Math.random() * 0.64,
      y: 0.22 + Math.random() * 0.56,
    }));
    for (let k = 0; k < 70; k++) {
      for (let i = 0; i < out.length; i++) {
        for (let j = i + 1; j < out.length; j++) {
          let dx = out[i].x - out[j].x;
          let dy = out[i].y - out[j].y;
          let dist = Math.hypot(dx, dy) || 0.0008;
          const f = 0.00035 / (dist * dist);
          dx /= dist;
          dy /= dist;
          out[i].x += dx * f;
          out[i].y += dy * f;
          out[j].x -= dx * f;
          out[j].y -= dy * f;
        }
        out[i].x = Math.min(0.86, Math.max(0.14, out[i].x));
        out[i].y = Math.min(0.82, Math.max(0.18, out[i].y));
      }
    }
    return out;
  }

  function edgeOrder() {
    if (!edges.length) return [];
    const n = nodes.length;
    const adj = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) {
      adj[a].push(b);
      adj[b].push(a);
    }
    let start = 0;
    let best = 1e9;
    for (let i = 0; i < n; i++) {
      if (nodes[i].x < best) {
        best = nodes[i].x;
        start = i;
      }
    }
    const seenE = new Set();
    const order = [];
    function walk(u) {
      const nbrs = adj[u].slice().sort((x, y) => nodes[x].x - nodes[y].x);
      for (const v of nbrs) {
        const key = u < v ? `${u}-${v}` : `${v}-${u}`;
        if (seenE.has(key)) continue;
        seenE.add(key);
        order.push([u, v]);
        walk(v);
      }
    }
    walk(start);
    return order;
  }

  function hitNode(px, py, w, h) {
    let id = -1;
    let bd = 18;
    nodes.forEach((n, i) => {
      const p = toPix(n, w, h);
      const d = Math.hypot(p.x - px, p.y - py);
      if (d < bd) {
        bd = d;
        id = i;
      }
    });
    return id;
  }

  PO.engine.onDraw(({ ctx, w, h, dt, pointer }) => {
    if (mode === "off") return;
    if (mode === "compose") {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      nodes.forEach((n, i) => {
        const p = toPix(n, w, h);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "10px IBM Plex Mono, monospace";
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.fillText(String(i + 1).padStart(2, "0"), p.x + 8, p.y - 8);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
      });
      return;
    }

    const pts = nodes.map((n) => toPix(n, w, h));
    if (drag >= 0) {
      nodes[drag].x = Math.min(0.92, Math.max(0.08, pointer.x / w));
      nodes[drag].y = Math.min(0.9, Math.max(0.1, pointer.y / h));
    }
    if (solved && shock > 0) {
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].x += (home[i].x - nodes[i].x) * Math.min(1, dt * 4);
        nodes[i].y += (home[i].y - nodes[i].y) * Math.min(1, dt * 4);
      }
    }

    crossings = solved ? [] : countCross(pts, edges);
    ctx.lineWidth = 1;
    const order = edgeOrder();
    const totalLen = order.length || 1;
    edges.forEach((e) => {
      const a = pts[e[0]],
        b = pts[e[1]];
      ctx.strokeStyle = solved ? "rgba(255,255,255,0.82)" : "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    if (solved && message) {
      reveal += dt * 18;
      const nChars = Math.min(message.length, Math.max(0, Math.floor(reveal)));
      const path = order.length ? order : edges;
      const segs = path.map(([ia, ib]) => {
        const a = pts[ia];
        const b = pts[ib];
        return { a, b, len: Math.hypot(b.x - a.x, b.y - a.y) };
      });
      const total = segs.reduce((s, g) => s + g.len, 0) || 1;
      ctx.font = "12px IBM Plex Mono, monospace";
      ctx.fillStyle = "rgba(245,245,247,0.92)";
      for (let ci = 0; ci < nChars; ci++) {
        const along = ((ci + 0.5) / Math.max(nChars, 1)) * total;
        let acc = 0;
        let placed = false;
        for (const g of segs) {
          if (acc + g.len >= along || g === segs[segs.length - 1]) {
            const t = g.len ? Math.min(1, Math.max(0, (along - acc) / g.len)) : 0;
            const x = g.a.x + (g.b.x - g.a.x) * t;
            const y = g.a.y + (g.b.y - g.a.y) * t;
            ctx.fillText(message[ci], x, y - 8);
            placed = true;
            break;
          }
          acc += g.len;
        }
        if (!placed) ctx.fillText(message[ci], 48 + ci * 10, h - 72);
      }
    }

    for (const p of crossings) {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 8);
      g.addColorStop(0, "rgba(255,59,59,0.95)");
      g.addColorStop(1, "rgba(255,59,59,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff3b3b";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (solved && shock > 0) {
      shock -= dt;
      const r = (1 - shock / 0.9) * Math.max(w, h);
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, shock)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    pts.forEach((p, i) => {
      ctx.fillStyle = solved ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, drag === i ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (solved) {
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    ctx.font = "10px IBM Plex Mono, monospace";
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.fillText(`CROSSINGS ${String(crossings.length).padStart(2, "0")}`, 28, h - 28);

    if (!solved && crossings.length === 0 && message && mode === "play") {
      PO.starmap.win();
    }
  });

  window.addEventListener("pointerdown", (e) => {
    if (mode === "off") return;
    if (e.target.id !== "c") return;
    const { w, h } = PO.engine.size();
    if (mode === "compose") {
      if (nodes.length >= 6) return;
      nodes.push({ x: e.clientX / w, y: e.clientY / h });
      PO.ui.setHint(`节点 ${nodes.length} / 6  ·  至少 5 点后可完成编织`);
      if (nodes.length >= 5) PO.ui.allowFinishCompose(true);
      return;
    }
    if (mode === "play" && !solved) {
      drag = hitNode(e.clientX, e.clientY, w, h);
    }
  });
  window.addEventListener("pointerup", () => {
    drag = -1;
  });

  return {
    getMode() {
      return mode;
    },
    beginCompose() {
      mode = "compose";
      nodes = [];
      edges = [];
      home = [];
      message = "";
      solved = false;
      PO.boxes.setEnabled(false);
      PO.ui.allowFinishCompose(false);
    },
    nodeCount() {
      return nodes.length;
    },
    finishCompose(msg, passphrase) {
      if (nodes.length < 5) throw new Error("需要 5–6 个节点");
      home = nodes.map((n) => ({ x: n.x, y: n.y }));
      edges = planarEdges(home);
      let scrambled = scramble(home);
      let guard = 0;
      while (countCross(scrambled, edges).length === 0 && guard++ < 12) {
        scrambled = scramble(home);
      }
      if (countCross(scrambled, edges).length === 0) {
        const t = scrambled[0].x;
        scrambled[0].x = scrambled[1].x;
        scrambled[1].x = t;
      }
      const payload = { m: msg, n: scrambled, e: edges, h: home };
      return PO.crypto.encryptJson(payload, passphrase);
    },
    async loadToken(token, passphrase) {
      const data = await PO.crypto.decryptJson(token, passphrase);
      nodes = data.n;
      edges = data.e;
      home = data.h;
      message = data.m;
      solved = false;
      shock = 0;
      reveal = 0;
      mode = "play";
      PO.boxes.setEnabled(false);
    },
    win() {
      if (solved) return;
      solved = true;
      shock = 0.9;
      reveal = 0;
    },
    off() {
      mode = "off";
      nodes = [];
      drag = -1;
      solved = false;
    },
  };
})();
