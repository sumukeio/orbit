window.PO = window.PO || {};

PO.boxes = (() => {
  const DEFAULT_LOGS = [
    {
      id: "#011",
      timestamp: "2026.08.19 00:00:00",
      tag: "PROBABILITY",
      text: "两个坐标在浩瀚星系里能处于同一个局域网，在概率学上已经算是一次奇迹。",
    },
    {
      id: "#024",
      timestamp: "2026.08.19 01:14:08",
      tag: "MERGE",
      text: "今晚主干分支无冲突，所有测试全部通过。祝你的生活也是。",
    },
    {
      id: "#042",
      timestamp: "2026.08.19 02:23:59",
      tag: "KERNEL",
      text: "在这个到处都是重构和迭代的世界里，保持你的核心逻辑不变。",
    },
    {
      id: "#056",
      timestamp: "2026.08.19 18:30:12",
      tag: "GRAVITY",
      text: "宇宙很大，KPI 很小。今晚 18:30 准时打卡下班，是对引力场最基本的尊重。",
    },
    {
      id: "#069",
      timestamp: "2026.08.19 15:45:00",
      tag: "ENTROPY",
      text: "下午三点半的冰美式，是碳基生物对抗热力学第二定律（熵增）的唯一解药。",
    },
    {
      id: "#073",
      timestamp: "2026.08.19 19:10:33",
      tag: "SCHEDULE",
      text: "需求可能会改第 8 遍，但今晚的落日和晚霞不会重新排期。抬头看一下窗外吧。",
    },
    {
      id: "#088",
      timestamp: "2026.08.19 11:20:05",
      tag: "STANDBY",
      text: "如果在工位上感到电量不足，请将当前任务标记为挂起，去茶水间完成一次光合作用。",
    },
    {
      id: "#092",
      timestamp: "2026.08.19 21:05:40",
      tag: "ORIGIN",
      text: "构成你左手和右手的原子，可能来自两颗不同的超新星。你本身就是宇宙相遇的产物。",
    },
    {
      id: "#097",
      timestamp: "2026.08.19 22:15:19",
      tag: "PHOTON",
      text: "光子从太阳核心到达表面需要数十万年，再到达地球只要 8 分钟。慢一点没关系，总会抵达的。",
    },
    {
      id: "#100",
      timestamp: "2026.08.19 23:59:59",
      tag: "ORBIT",
      text: "星空不语，但始终为你保留着一块未被任何日程表占用的静止轨道。",
    },
    {
      id: "#011",
      timestamp: "2026.08.19 00:00:00",
      tag: "PROBABILITY",
      text: "两个坐标在浩瀚星系里能处于同一个局域网，在概率学上已经算是一次奇迹。",
    },
    {
      id: "#021",
      timestamp: "2026.08.19 01:07:07",
      tag: "ASYNC_AWAIT",
      text: "如果现实是阻塞的单线程，我愿意为你无限期 await，直到你的 Promise.resolve() 发生。",
    },
    {
      id: "#034",
      timestamp: "2026.08.19 02:14:20",
      tag: "TCP_HANDSHAKE",
      text: "三次握手建立连接，四次挥手告别过去。但在我的路由表里，你的端口永远处于 LISTEN 状态。",
    },
    {
      id: "#042",
      timestamp: "2026.08.19 03:22:15",
      tag: "GIT_LOG",
      text: "愿你的世界永远没有 merge conflict，哪怕经历无数次 rebase，最初的 commit 依然纯粹。",
    },
    {
      id: "#057",
      timestamp: "2026.08.19 14:30:00",
      tag: "TRY_CATCH",
      text: "我无法捕获宇宙中所有的 Exception，但只要进入你的 Scope，所有 Panic 都会被安全处理。",
    },
    {
      id: "#068",
      timestamp: "2026.08.19 17:45:12",
      tag: "PING_ECHO",
      text: "从发送 SYN 到收到 ACK 只要 12ms。光纤穿越了整座城市，只为了确认那一端的你依然在线。",
    },
    {
      id: "#079",
      timestamp: "2026.08.19 19:30:44",
      tag: "GARBAGE_COLLECT",
      text: "即使世界上最严格的垃圾回收机制（GC），也无法将我对你的所有底层引用标记为可清理。",
    },
    {
      id: "#083",
      timestamp: "2026.08.19 21:18:09",
      tag: "INFINITE_LOOP",
      text: "while (life.isRunning) { you.exist(); } —— 这是一个我永远不会主动 break 的死循环。",
    },
    {
      id: "#095",
      timestamp: "2026.08.19 22:50:33",
      tag: "PRIVATE_KEY",
      text: "向全宇宙广播我的公开公钥，但只有在你手中独一无二的私钥，才能解密我全部的心事。",
    },
    {
      id: "#100",
      timestamp: "2026.08.19 23:59:59",
      tag: "KERNEL_PANIC",
      text: "世界或许随时准备 Crash，但只要我们在同一段共享内存里，一切异常就都值得被宽恕。",
    },
  ];

  const STORE_KEY = "po.boxLogs";

  function cloneLogs(src) {
    return src.map((l) => ({ id: l.id, timestamp: l.timestamp, tag: l.tag, text: l.text }));
  }

  function loadLogs() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (!Array.isArray(raw) || raw.length !== DEFAULT_LOGS.length) return cloneLogs(DEFAULT_LOGS);
      return DEFAULT_LOGS.map((d, i) => {
        const u = raw[i] || {};
        return {
          id: d.id,
          timestamp: typeof u.timestamp === "string" && u.timestamp ? u.timestamp : d.timestamp,
          tag: typeof u.tag === "string" && u.tag ? u.tag : d.tag,
          text: typeof u.text === "string" && u.text.trim() ? u.text.trim() : d.text,
        };
      });
    } catch (_) {
      return cloneLogs(DEFAULT_LOGS);
    }
  }

  let LOGS = loadLogs();

  function persistLogs() {
    localStorage.setItem(STORE_KEY, JSON.stringify(LOGS));
  }

  function formatLog(log) {
    return `黑匣子 ${log.id}\nRECORDED：${log.timestamp}\nLOG：“${log.text}”`;
  }

  function nowStamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  function applyLogToItem(it, patch) {
    if (!it || !it.log) return null;
    const id = it.log.id;
    const idx = LOGS.findIndex((l) => l.id === id);
    if (idx < 0) return null;
    const next = {
      ...LOGS[idx],
      text: (patch.text ?? LOGS[idx].text).trim(),
      tag: (patch.tag ?? LOGS[idx].tag).trim() || LOGS[idx].tag,
      timestamp: patch.bumpTime === false ? LOGS[idx].timestamp : nowStamp(),
    };
    if (!next.text) return null;
    LOGS[idx] = next;
    it.log = next;
    it.seed = formatLog(next);
    it.idx = Number(next.id.replace("#", "")) || it.idx;
    persistLogs();
    return next;
  }

  const PHI = (1 + Math.sqrt(5)) / 2;

  function ico() {
    const raw = [];
    const pairs = [
      [0, 1, PHI],
      [1, PHI, 0],
      [PHI, 0, 1],
    ];
    for (const [a, b, c] of pairs) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          if (a === 0) raw.push([0, sa * b, sb * c]);
          else if (b === 0) raw.push([sa * a, 0, sb * c]);
          else raw.push([sa * a, sb * b, 0]);
        }
      }
    }
    const verts = raw.map((v) => {
      const n = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / n, v[1] / n, v[2] / n];
    });
    const edges = [];
    const seen = new Set();
    for (let i = 0; i < verts.length; i++) {
      const d = [];
      for (let j = 0; j < verts.length; j++) {
        if (i === j) continue;
        d.push([j, Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2])]);
      }
      d.sort((a, b) => a[1] - b[1]);
      for (let k = 0; k < 5; k++) {
        const j = d[k][0];
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      }
    }
    return { verts, edges };
  }

  function octa() {
    const verts = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
    const edges = [
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [2, 4],
      [2, 5],
      [3, 4],
      [3, 5],
    ];
    return { verts, edges };
  }

  function rot(v, ax, ay, az) {
    let [x, y, z] = v;
    let c = Math.cos(ax),
      s = Math.sin(ax);
    let y1 = y * c - z * s,
      z1 = y * s + z * c;
    y = y1;
    z = z1;
    c = Math.cos(ay);
    s = Math.sin(ay);
    let x1 = x * c + z * s;
    z1 = -x * s + z * c;
    x = x1;
    z = z1;
    c = Math.cos(az);
    s = Math.sin(az);
    x1 = x * c - y * s;
    y1 = x * s + y * c;
    return [x1, y1, z];
  }

  const meshPool = [ico(), octa()];
  let items = [];
  let enabled = true;
  let hover = null;
  let audio = null;
  let noiseGain = null;

  function bootAudio() {
    if (audio) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = new AC();
    const buf = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = audio.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 920;
    filter.Q.value = 0.7;
    noiseGain = audio.createGain();
    noiseGain.gain.value = 0;
    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audio.destination);
    src.start();
  }

  function reset() {
    const { w, h } = PO.engine.size();
    const cols = 5;
    const rows = 2;
    items = LOGS.map((log, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const jx = (Math.random() - 0.5) * 0.04;
      const jy = (Math.random() - 0.5) * 0.05;
      return {
        mesh: meshPool[i % meshPool.length],
        x: w * (0.12 + col * 0.19 + jx),
        y: h * (0.34 + row * 0.26 + jy),
        z: 0,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 18,
        ax: Math.random() * Math.PI,
        ay: Math.random() * Math.PI,
        az: 0,
        wax: 0.16 + Math.random() * 0.14,
        way: 0.1 + Math.random() * 0.12,
        scale: 15 + (i % 3) * 3,
        log,
        seed: formatLog(log),
        idx: Number(log.id.replace("#", "")) || i,
      };
    });
  }

  function nearest(px, py) {
    let best = null;
    let bd = 1e9;
    for (const it of items) {
      const d = Math.hypot(it.x - px, it.y - py);
      if (d < bd) {
        bd = d;
        best = it;
      }
    }
    return { it: best, d: bd };
  }

  function draw(ctx, it, t) {
    const pts = it.mesh.verts.map((v) => {
      const r = rot(v, it.ax, it.ay, it.az);
      const persp = 1.15 / (1.15 + r[2] * 0.35);
      return {
        x: it.x + r[0] * it.scale * persp,
        y: it.y + r[1] * it.scale * persp,
        z: r[2],
      };
    });
    ctx.strokeStyle = hover === it ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.38)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [a, b] of it.mesh.edges) {
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
    }
    ctx.stroke();
    const pulse = 0.2 + 0.15 * Math.sin(t * 0.002 + it.idx);
    ctx.fillStyle = `rgba(255,255,255,${pulse})`;
    ctx.fillRect(it.x - 1, it.y - 1, 2, 2);
  }

  function drawCrosshair(ctx, x, y) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 16, y);
    ctx.lineTo(x - 4, y);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 16, y);
    ctx.moveTo(x, y - 16);
    ctx.lineTo(x, y - 4);
    ctx.moveTo(x, y + 4);
    ctx.lineTo(x, y + 16);
    ctx.stroke();
    ctx.restore();
  }

  PO.engine.onDraw(({ ctx, w, h, dt, now, pointer }) => {
    if (!enabled) {
      PO.engine.setLens(null);
      document.body.classList.remove("crosshair");
      if (noiseGain) noiseGain.gain.setTargetAtTime(0, audio.currentTime, 0.08);
      return;
    }
    if (!items.length) reset();
    hover = null;
    for (const it of items) {
      it.vx += (Math.random() - 0.5) * 22 * dt;
      it.vy += (Math.random() - 0.5) * 22 * dt;
      it.vx *= 0.995;
      it.vy *= 0.995;
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.ax += it.wax * dt;
      it.ay += it.way * dt;
      const m = 36;
      if (it.x < m) {
        it.x = m;
        it.vx *= -0.9;
      }
      if (it.x > w - m) {
        it.x = w - m;
        it.vx *= -0.9;
      }
      if (it.y < m + 40) {
        it.y = m + 40;
        it.vy *= -0.9;
      }
      if (it.y > h - m - 40) {
        it.y = h - m - 40;
        it.vy *= -0.9;
      }
    }
    const n = nearest(pointer.x, pointer.y);
    const close = n.it && n.d < 80;
    hover = close ? n.it : null;
    PO.engine.setLens(hover ? { x: hover.x, y: hover.y } : null);
    document.body.classList.toggle("crosshair", !!hover);
    if (noiseGain && audio) {
      const g = hover ? 0.028 : 0;
      noiseGain.gain.setTargetAtTime(g, audio.currentTime, 0.12);
    }
    for (const it of items) draw(ctx, it, now);
    if (hover) drawCrosshair(ctx, pointer.x, pointer.y);
  });

  window.addEventListener(
    "pointerdown",
    () => {
      bootAudio();
    },
    { once: true }
  );

  return {
    setEnabled(v) {
      enabled = v;
      if (!v) {
        hover = null;
        PO.engine.setLens(null);
      }
    },
    reset,
    hit(px, py) {
      if (!enabled) return null;
      const n = nearest(px, py);
      return n.d < 36 ? n.it : null;
    },
    toss(it) {
      it.vx = (Math.random() - 0.5) * 220;
      it.vy = (Math.random() - 0.5) * 220;
    },
    updateLog(it, patch) {
      return applyLogToItem(it, patch || {});
    },
    resetLogs() {
      LOGS = cloneLogs(DEFAULT_LOGS);
      persistLogs();
      for (const it of items) {
        const fresh = LOGS.find((l) => l.id === it.log.id);
        if (!fresh) continue;
        it.log = fresh;
        it.seed = formatLog(fresh);
        it.idx = Number(fresh.id.replace("#", "")) || it.idx;
      }
    },
    get LOGS() {
      return LOGS;
    },
    formatLog,
  };
})();
