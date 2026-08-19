window.PO = window.PO || {};

PO.engine = (() => {
  const STAR_COUNT = 180;
  const stars = [];
  const meteors = [];
  let canvas, ctx, w, h, dpr;
  let t0 = performance.now();
  let reverse = false;
  let reverseLock = false;
  let reverseUntil = 0;
  let frozen = false;
  let gridHover = null;
  let pointer = { x: 0, y: 0, down: false };
  let raf = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnStars() {
    stars.length = 0;
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        s: Math.random() * 1.4 + 0.2,
        a: Math.random() * 0.55 + 0.12,
        f: Math.random() * 1.4 + 0.35,
        p: Math.random() * Math.PI * 2,
      });
    }
  }

  const MAX_METEORS = 96;
  const SHOWER_TARGET = 64;

  function spawnMeteor(inField) {
    const up = reverse;
    const base = up ? -Math.PI / 2 : Math.PI * 0.58;
    const ang = base + (Math.random() - 0.5) * 0.42;
    const speed = (up ? 3.2 : 0.85) * (0.75 + Math.random() * 1.1);
    let x;
    let y;
    if (inField) {
      x = Math.random() * w;
      y = Math.random() * h;
    } else if (up) {
      if (Math.random() < 0.55) {
        x = Math.random() * (w + 80) - 40;
        y = h + 12 + Math.random() * 80;
      } else {
        x = w + 12 + Math.random() * 80;
        y = Math.random() * h;
      }
    } else if (Math.random() < 0.55) {
      x = Math.random() * (w + 80) - 40;
      y = -12 - Math.random() * 90;
    } else {
      x = -12 - Math.random() * 90;
      y = Math.random() * h;
    }
    meteors.push({
      x,
      y,
      vx: Math.cos(ang) * speed * 60,
      vy: Math.sin(ang) * speed * 60,
      len: 28 + Math.random() * 70,
      life: 1,
      decay: 0.05 + Math.random() * 0.07,
    });
  }

  function fillShower() {
    while (meteors.length < SHOWER_TARGET) spawnMeteor(true);
  }

  function lensPoint(px, py) {
    if (!gridHover) return { x: px, y: py };
    const dx = px - gridHover.x;
    const dy = py - gridHover.y;
    const r = Math.hypot(dx, dy);
    const R = 90;
    if (r > R || r < 0.001) return { x: px, y: py };
    const k = (1 - r / R) * (1 - r / R) * 22;
    return { x: px - (dx / r) * k, y: py - (dy / r) * k };
  }

  function drawGrid() {
    ctx.strokeStyle = "rgba(255,255,255,0.045)";
    ctx.lineWidth = 1;
    const step = 56;
    ctx.beginPath();
    for (let x = 0; x <= w; x += step) {
      const a = lensPoint(x, 0);
      ctx.moveTo(a.x, a.y);
      for (let y = step; y <= h; y += step) {
        const p = lensPoint(x, y);
        ctx.lineTo(p.x, p.y);
      }
    }
    for (let y = 0; y <= h; y += step) {
      const a = lensPoint(0, y);
      ctx.moveTo(a.x, a.y);
      for (let x = step; x <= w; x += step) {
        const p = lensPoint(x, y);
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.stroke();
  }

  function drawStars(now) {
    const t = now * 0.001;
    for (const s of stars) {
      const x = s.x * w;
      const y = s.y * h;
      const p = lensPoint(x, y);
      const flick = s.a * (0.55 + 0.45 * Math.sin(t * s.f + s.p));
      ctx.fillStyle = `rgba(255,255,255,${flick})`;
      ctx.fillRect(p.x, p.y, s.s, s.s);
    }
  }

  function updateMeteors(dt, now) {
    reverse = reverseLock || now < reverseUntil;
    const target = reverse ? MAX_METEORS : SHOWER_TARGET;
    let budget = reverse ? 6 : 4;
    while (meteors.length < target && budget-- > 0) spawnMeteor(false);
    if (meteors.length < target && Math.random() < 0.5) spawnMeteor(false);
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= m.decay * dt;
      if (m.life <= 0 || m.x < -80 || m.x > w + 80 || m.y < -80 || m.y > h + 80) {
        meteors.splice(i, 1);
      }
    }
  }

  function drawMeteors() {
    ctx.lineCap = "square";
    for (const m of meteors) {
      const sp = Math.hypot(m.vx, m.vy) || 1;
      const ux = m.vx / sp;
      const uy = m.vy / sp;
      ctx.globalAlpha = Math.max(0, m.life) * 0.85;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - ux * m.len, m.y - uy * m.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const hooks = [];

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!ctx) return;
    const dt = Math.min(0.033, (now - t0) / 1000);
    t0 = now;
    if (!frozen) {
      ctx.fillStyle = "#08080C";
      ctx.fillRect(0, 0, w, h);
      drawGrid();
      drawStars(now);
      updateMeteors(dt, now);
      drawMeteors();
      for (const hook of hooks) hook({ ctx, w, h, dt, now, pointer, reverse });
    }
  }

  return {
    pointer,
    init(el) {
      canvas = el;
      ctx = canvas.getContext("2d");
      resize();
      spawnStars();
      fillShower();
      window.addEventListener("resize", resize);
      window.addEventListener("pointermove", (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      });
      window.addEventListener("pointerdown", () => {
        pointer.down = true;
      });
      window.addEventListener("pointerup", () => {
        pointer.down = false;
      });
      raf = requestAnimationFrame(frame);
    },
    size() {
      return { w, h, ctx, canvas };
    },
    onDraw(fn) {
      hooks.push(fn);
    },
    setLens(pos) {
      gridHover = pos;
    },
    burstReverse(ms) {
      reverseUntil = performance.now() + ms;
      meteors.length = 0;
      for (let i = 0; i < 80; i++) spawnMeteor(i < 40);
    },
    toggleReverse() {
      reverseLock = !reverseLock;
      return reverseLock;
    },
    isReverseLocked() {
      return reverseLock;
    },
    setFrozen(v) {
      frozen = v;
      document.getElementById("c").classList.toggle("frozen", v);
    },
    isReverse() {
      return reverse;
    },
  };
})();
