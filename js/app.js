window.PO = window.PO || {};

PO.ui = {
  setHint(t) {
    const el = document.getElementById("hint");
    if (el) el.textContent = t || "";
  },
  setStatus(t) {
    const el = document.getElementById("status");
    if (el) el.textContent = t;
  },
  allowFinishCompose(on) {
    document.getElementById("btn-finish-compose").disabled = !on;
  },
  async copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.setStatus("COPIED");
    } catch (_) {
      window.prompt("复制链接", text);
    }
  },
  open(id) {
    document.getElementById(id).classList.add("open");
  },
  close(id) {
    document.getElementById(id).classList.remove("open");
  },
  typewrite(el, text, done) {
    el.textContent = "";
    let i = 0;
    const tick = () => {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(tick, 28);
      else done && done();
    };
    tick();
  },
  showReport() {
    const now = new Date();
    const ts = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const pct = (99.1 + Math.random() * 0.8).toFixed(1);
    const line = `α 与 β 于 ${ts} 完成星轨并网，轨道重合度 ${pct}%`;
    document.getElementById("report-body").textContent = line;
    document.getElementById("report-meta").textContent = "ORBIT REPORT // CLASSIFIED LOCAL";
    this.open("overlay-report");
  },
};

PO.vault = [];
try {
  PO.vault = JSON.parse(localStorage.getItem("po.vault") || "[]");
} catch (_) {
  PO.vault = [];
}

function renderVault() {
  const ul = document.getElementById("vault-list");
  ul.innerHTML = PO.vault.map((t) => `<li>${escapeHtml(t)}</li>`).join("") || "<li>空</li>";
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function route() {
  const hash = location.hash || "";
  if (hash.startsWith("#star=")) {
    PO.boxes.setEnabled(false);
    PO.orbitGame.stop();
    PO.ui.setHint("拓扑密信 · 输入暗号以展开星图");
    PO.ui.setStatus("STAR / LOCKED");
    document.getElementById("cipher-bar").classList.add("show");
    document.getElementById("btn-finish-compose").hidden = true;
    return;
  }
  if (hash.startsWith("#orbit=")) {
    const id = decodeURIComponent(hash.slice(7));
    document.getElementById("cipher-bar").classList.remove("show");
    if (PO.orbitGame.isSelf(id)) return;
    if (!PO.orbitGame.active) PO.orbitGame.join(id);
    return;
  }
  document.getElementById("cipher-bar").classList.remove("show");
  PO.ui.setHint("");
  PO.ui.setStatus("SYS.READY");
}

function boot() {
  PO.engine.init(document.getElementById("c"));
  PO.boxes.reset();
  renderVault();

  const clock = document.getElementById("clock");
  const tick = () => {
    const d = new Date();
    clock.textContent = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}  ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  };
  tick();
  setInterval(tick, 1000);

  document.getElementById("btn-weave").onclick = () => {
    PO.orbitGame.stop();
    history.replaceState(null, "", location.pathname + location.search);
    PO.starmap.beginCompose();
    PO.ui.setStatus("WEAVE");
    PO.ui.setHint("在画布轻点 5–6 个坐标以放置星点");
    document.getElementById("btn-finish-compose").hidden = false;
    document.getElementById("cipher-bar").classList.remove("show");
  };

  document.getElementById("btn-finish-compose").onclick = () => {
    if (PO.starmap.nodeCount() < 5) return;
    PO.ui.open("overlay-weave");
  };

  document.getElementById("btn-weave-go").onclick = async () => {
    const msg = document.getElementById("weave-msg").value.trim();
    const pass = document.getElementById("weave-pass").value;
    const err = document.getElementById("weave-err");
    err.textContent = "";
    if (!msg || !pass) {
      err.textContent = "寄语与暗号均为必填";
      return;
    }
    try {
      const token = await PO.starmap.finishCompose(msg, pass);
      const url = `${location.origin}${location.pathname}${location.search}#star=${token}`;
      await PO.ui.copy(url);
      document.getElementById("weave-url").textContent = url;
      PO.starmap.off();
      PO.boxes.setEnabled(true);
      document.getElementById("btn-finish-compose").hidden = true;
      PO.ui.setHint("加密链接已复制 · 将暗号另行告知收信人");
      PO.ui.setStatus("STAR / PACKED");
    } catch (e) {
      err.textContent = e.message || "加密失败（需要 HTTPS 或 localhost）";
    }
  };

  document.getElementById("btn-weave-close").onclick = () => PO.ui.close("overlay-weave");

  document.getElementById("btn-orbit").onclick = () => {
    history.replaceState(null, "", location.pathname + location.search);
    document.getElementById("cipher-bar").classList.remove("show");
    document.getElementById("btn-finish-compose").hidden = true;
    PO.orbitGame.host();
  };

  document.getElementById("btn-reverse").onclick = () => {
    const on = PO.engine.toggleReverse();
    document.getElementById("btn-reverse").textContent = on ? "逆流 ON" : "流星逆流";
  };

  document.getElementById("btn-cipher").onclick = async () => {
    const token = (location.hash || "").replace(/^#star=/, "");
    const pass = document.getElementById("cipher-input").value;
    const err = document.getElementById("cipher-err");
    err.textContent = "";
    try {
      await PO.starmap.loadToken(token, pass);
      document.getElementById("cipher-bar").classList.remove("show");
      PO.ui.setHint("拖拽星点直至交点归零");
      PO.ui.setStatus("STAR / UNLOCKED");
    } catch (_) {
      err.textContent = "暗号错误或载荷损坏";
    }
  };

  document.getElementById("btn-vault").onclick = () => {
    document.getElementById("vault").classList.toggle("open");
  };

  function setCardEditMode(on) {
    const edit = document.getElementById("card-edit");
    const body = document.getElementById("card-body");
    const err = document.getElementById("card-err");
    edit.hidden = !on;
    body.hidden = on;
    document.getElementById("btn-card-edit").hidden = on;
    document.getElementById("btn-card-save").hidden = !on;
    document.getElementById("btn-card-cancel").hidden = !on;
    document.getElementById("btn-card-toss").hidden = on;
    document.getElementById("btn-card-keep").hidden = on;
    err.textContent = "";
  }

  function refreshOpenCard(log) {
    const body = document.getElementById("card-body");
    const full = PO.boxes.formatLog(log);
    body.dataset.full = full;
    document.getElementById("card-title").textContent = `BLACKBOX  ${log.id}`;
    document.getElementById("card-meta").textContent = `RECORDED  ${log.timestamp}    ${log.tag}`;
    body.textContent = `LOG：“${log.text}”`;
  }

  document.getElementById("btn-card-edit").onclick = () => {
    const hit = PO._openBox;
    if (!hit || !hit.log) return;
    document.getElementById("card-tag").value = hit.log.tag || "";
    document.getElementById("card-text").value = hit.log.text || "";
    setCardEditMode(true);
    document.getElementById("card-text").focus();
  };

  document.getElementById("btn-card-cancel").onclick = () => {
    setCardEditMode(false);
  };

  document.getElementById("btn-card-save").onclick = () => {
    const hit = PO._openBox;
    const err = document.getElementById("card-err");
    err.textContent = "";
    if (!hit) return;
    const text = document.getElementById("card-text").value.trim();
    const tag = document.getElementById("card-tag").value.trim();
    if (!text) {
      err.textContent = "LOG 不能为空";
      return;
    }
    const next = PO.boxes.updateLog(hit, { text, tag });
    if (!next) {
      err.textContent = "保存失败";
      return;
    }
    setCardEditMode(false);
    refreshOpenCard(next);
    PO.ui.setStatus("BOX / UPDATED");
  };

  document.getElementById("btn-card-toss").onclick = () => {
    if (PO._openBox) PO.boxes.toss(PO._openBox);
    setCardEditMode(false);
    PO.ui.close("overlay-card");
  };

  document.getElementById("btn-card-keep").onclick = () => {
    const t = document.getElementById("card-body").dataset.full || "";
    PO.vault.unshift(t);
    localStorage.setItem("po.vault", JSON.stringify(PO.vault.slice(0, 24)));
    renderVault();
    setCardEditMode(false);
    PO.ui.close("overlay-card");
  };

  document.getElementById("btn-report-copy").onclick = () => {
    PO.ui.copy(document.getElementById("report-body").textContent);
  };

  document.getElementById("btn-report-shot").onclick = async () => {
    const text = document.getElementById("report-body").textContent;
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 675;
    const x = c.getContext("2d");
    x.fillStyle = "#08080C";
    x.fillRect(0, 0, 1200, 675);
    x.strokeStyle = "rgba(255,255,255,0.35)";
    x.strokeRect(48, 48, 1104, 579);
    x.fillStyle = "rgba(255,255,255,0.4)";
    x.font = "18px IBM Plex Mono, monospace";
    x.fillText("PROJECT ORBIT  //  REPORT", 80, 120);
    x.fillStyle = "#f5f5f7";
    x.font = "28px IBM Plex Mono, monospace";
    wrapText(x, text, 80, 280, 1040, 42);
    const a = document.createElement("a");
    a.download = "orbit-report.png";
    a.href = c.toDataURL("image/png");
    a.click();
  };

  document.getElementById("btn-report-close").onclick = () => PO.ui.close("overlay-report");

  window.addEventListener("pointerdown", (e) => {
    if (e.target.id !== "c") return;
    if (PO.starmap.getMode() !== "off") return;
    if (PO.orbitGame.active) return;
    const hit = PO.boxes.hit(e.clientX, e.clientY);
    if (!hit) return;
    PO._openBox = hit;
    const log = hit.log;
    setCardEditMode(false);
    refreshOpenCard(log);
    PO.ui.open("overlay-card");
    PO.ui.typewrite(document.getElementById("card-body"), `LOG：“${log.text}”`);
  });

  window.addEventListener("hashchange", route);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const edit = document.getElementById("card-edit");
      if (edit && !edit.hidden) {
        setCardEditMode(false);
        return;
      }
      PO.ui.close("overlay-card");
      PO.ui.close("overlay-weave");
      PO.ui.close("overlay-report");
    }
  });

  route();
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const chars = text.split("");
  let line = "";
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(line, x, y);
      line = ch;
      y += lh;
    } else line = test;
  }
  ctx.fillText(line, x, y);
}

document.addEventListener("DOMContentLoaded", boot);
