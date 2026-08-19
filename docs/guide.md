# Project Orbit 使用指南

> 星轨共振站 · 内网纯静态互动页  
> 视觉：深黑 `#08080C`、1px 冷白线框、瑞士极简排版

---

## 1. 快速开始

### 1.1 内网发布（推荐：Python HTTPS）

完整功能（星图加密、剪贴板、黑匣子持久化）需要 **HTTPS 安全上下文**。

**依赖（只需一次）**

```powershell
pip install cryptography
```

**启动服务**

```powershell
cd D:\j\OpenProject\xg
powershell -ExecutionPolicy Bypass -File .\scripts\start-https.ps1
```

或直接：

```powershell
python scripts/start-https.py
```

启动后会显示本机与内网地址，例如：

```text
[orbit] Local: https://127.0.0.1:8765/
[orbit] LAN:   https://10.10.19.126:8765/
```

- **本机访问**：`https://127.0.0.1:8765/`
- **同事访问**：`https://<你的内网IP>:8765/`

**首次打开**浏览器会提示自签证书不受信任 → 点「高级」→「继续访问」。

**停止服务**：终端 `Ctrl + C`。

> 证书由 `scripts/gen_cert.py` 自动生成，包含 `localhost`、`127.0.0.1` 与当前内网 IP（存于 `certs/`）。

---

### 1.2 内网发布（备选：Caddy HTTPS）

若更习惯 Caddy，可使用文件证书模式（已弃用易出错的 `tls internal`）：

```powershell
pip install cryptography
powershell -ExecutionPolicy Bypass -File .\scripts\start-caddy.ps1
```

脚本会先调用 `gen_cert.py` 生成 `certs/cert.pem`，再启动 Caddy。

---

### 1.3 本地临时调试（HTTP，功能受限）

仅适合快速看深空巡航与黑匣子，**不支持星图加密**：

```powershell
cd D:\j\OpenProject\xg
python -m http.server 8765 --bind 0.0.0.0
```

访问 `http://127.0.0.1:8765/`。  
若要用 Caddy，请先停掉占用 8765 端口的 Python 进程：

```powershell
netstat -ano | findstr ":8765"
taskkill /PID <PID> /F
```

---

## 2. 页面概览

| 区域 | 说明 |
| --- | --- |
| 画布 | 深空星空、满屏流星雨、10 个漂浮线框黑匣子 |
| 顶部 HUD | 编织星图 / 星轨对接 / 流星逆流 / 我的黑匣子 |
| 底部状态 | `SYS.READY`、实时时钟 |
| 右侧 Session Vault | 本次会话收藏的黑匣子文案 |

---

## 3. 三种玩法

页面通过 **URL Hash** 与顶部按钮切换模式：

| 模式 | URL 标识 | 入口 |
| --- | --- | --- |
| 深空巡航（默认） | 无 Hash | 打开首页 |
| 拓扑密信 | `#star=<密文>` | 「编织星图」或打开分享链接 |
| 双人引力 | `#orbit=<PeerID>` | 「星轨对接」或打开对接链接 |

---

### 3.1 深空巡航 · 黑匣子打捞

**浏览**

- 约 180 颗呼吸闪烁星点、满屏细线流星
- 10 个线框多面体（黑匣子）缓慢自转漂浮

**交互**

1. 鼠标靠近黑匣子 **80px 内** → 出现引力准星，背景网格轻微透镜畸变，伴随极低白噪音
2. **点击**黑匣子 → 弹出卡片，打字机效果展示 LOG
3. 卡片操作：
   - **编辑文案** → 修改 TAG / LOG → **保存**（写入该匣，浏览器 `localStorage` 持久化）
   - **回掷太空** → 关闭卡片，黑匣子弹开继续漂浮
   - **放入我的黑匣子** → 文案加入右侧 Session Vault（本会话收藏，最多 24 条）

**其它**

- **流星逆流**：切换流星雨反重力向上喷射
- **Esc**：关闭浮层；编辑中按 Esc 先退出编辑

**预置文案**

初始 10 条 LOG 见策划文档 `require.md`（#011–#100）。保存后仅影响本浏览器，不会改仓库源码。

---

### 3.2 拓扑密信 · 编织与解绳

#### 发信（编织星图）

1. 点击 **「编织星图」**
2. 在画布上轻点 **5–6 个**坐标放置星点
3. 点 **「完成放置」**
4. 填写 **寄语** 与 **解锁暗号**（暗号需另行告知收信人，不要写在链接里）
5. 点 **「加密并复制链接」**

生成链接形如：

```text
https://10.10.19.126:8765/#star=eyJ2IjoxLCJzIjoi...
```

#### 收信（解开拓扑）

1. 打开带 `#star=` 的链接
2. 底部输入 **暗号** → **「展开星图」**
3. 中央出现打结星团；连线交点处显示 **红色光点**
4. **拖拽星点**，消除所有交叉（左下角 `CROSSINGS` 变为 `00`）
5. 交点归零 → 白色冲击波 + 寄语沿连线逐字点亮

**注意**

- 必须在 **HTTPS**（或 localhost）下使用，否则加密/解密会失败
- 暗号错误会提示「暗号错误或载荷损坏」，不会泄露明文

---

### 3.3 双人引力 · 星轨对接

#### 建立连接

1. **发起方（α）** 点击 **「星轨对接」**
2. 自动生成 `#orbit=<PeerID>` 链接并尝试复制到剪贴板
3. **对接方（β）** 在另一台设备/浏览器打开该链接
4. 双方状态变为 `LINK ESTABLISHED`

#### 玩法

- 屏幕中央：虚线引力靶心（缓慢漂移）
- α 控制左侧光核，β 控制右侧光核
- 光核带 **质量、阻尼、惯性**，并有随机「宇宙风」扰动，不直接贴鼠标
- 双方将光核拖入靶心（距离 < 15px）并 **保持 3 秒**
- 成功瞬间：画面灰度定格 0.4s → 流星逆流爆发 → 弹出战报卡片

战报支持 **复制战报**、**导出截图**。

**注意**

- 需要浏览器能访问 **PeerJS 公网信令**（内网若禁外网会失败）
- 发起方不要自己再打开自己的 `#orbit=` 链接（会跳过自连接）

---

## 4. 内网分享链接模板

把 `<IP>` 换成你的内网 IP（如 `10.10.19.126`）：

| 用途 | 链接 |
| --- | --- |
| 首页 | `https://<IP>:8765/` |
| 星图密信 | `https://<IP>:8765/#star=<密文>` |
| 双人对接 | `https://<IP>:8765/#orbit=<PeerID>` |

暗号、Peer 会话 ID 建议通过 IM / 口头单独传递。

---

## 5. 常见问题

### 5.1 Caddy 启动报端口占用

```text
listen tcp :8765: bind: Only one usage of each socket address...
```

**原因**：8765 已被其它进程占用（常见是之前开的 `python -m http.server 8765`）。

**处理**：

```powershell
netstat -ano | findstr ":8765"
taskkill /PID <PID> /F
```

然后重新运行 `start-caddy.ps1`。脚本现在会在启动前自动检测并提示占用进程。

---

### 5.2 浏览器报 ERR_SSL_PROTOCOL_ERROR

```text
This site can't provide a secure connection
127.0.0.1 sent an invalid response.
ERR_SSL_PROTOCOL_ERROR
```

**原因**：Windows 上 Caddy `tls internal` 可能与 Schannel 握手不兼容。

**推荐处理：改用 Python HTTPS（已验证可用）**

1. 停掉当前 Caddy（`Ctrl+C`）或结束占用 8765 的进程  
2. 执行：
   ```powershell
   pip install cryptography
   powershell -ExecutionPolicy Bypass -File .\scripts\start-https.ps1
   ```
3. 访问 `https://127.0.0.1:8765/`

若坚持用 Caddy，请确保使用 **文件证书** 版 `Caddyfile`（`tls ./certs/cert.pem ./certs/key.pem`），并先运行 `python scripts/gen_cert.py`。

其它排查：

- URL 必须是 `https://`，不要用 `http://`
- 无痕窗口 / 清除 `chrome://net-internals/#sockets` → Flush socket pools
- 确认 8765 未被旧 Python HTTP 服务占用

---

### 5.3 同事打不开你的链接

1. 确认 Caddy 终端仍在运行（未 `Ctrl+C` 退出）
2. 确认防火墙已放行 8765（`start-caddy.ps1` 会尝试自动添加规则）
3. 若仍失败，**管理员 PowerShell** 手动添加：

```powershell
New-NetFirewallRule -DisplayName "Project Orbit 8765" -Direction Inbound -Protocol TCP -LocalPort 8765 -Action Allow
```

4. 确认同事使用的是 `https://` 而非 `http://`

---

### 5.4 编织星图提示「加密失败」

- 必须使用 **HTTPS** 或 **localhost**
- 纯 `http://内网IP` 下 Web Crypto API 不可用

---

### 5.5 星轨对接一直「AWAITING β」或连接失败

- 检查内网是否允许访问外网（PeerJS 信令服务器）
- 确认 β 方打开的是完整链接（含 `#orbit=`）
- 刷新后重新点击「星轨对接」生成新 Peer ID

---

### 5.6 黑匣子编辑后刷新还在吗？

会。保存在浏览器 `localStorage` 键 `po.boxLogs`。  
清除站点数据会恢复为默认十条文案。

---

## 6. 目录结构

```text
xg/
├── index.html          # 入口页
├── Caddyfile           # Caddy HTTPS 配置
├── css/orbit.css       # 样式
├── js/
│   ├── engine.js       # 深空 Canvas（星点、流星）
│   ├── boxes.js        # 黑匣子多面体与文案
│   ├── starmap.js      # 星图拓扑解绳
│   ├── crypto.js       # AES-GCM 加密
│   ├── orbit.js        # PeerJS 双人引力
│   └── app.js          # HUD 与路由
├── scripts/
│   ├── start-caddy.ps1 # 推荐启动脚本
│   └── start-caddy.bat # 备用启动脚本
└── docs/
    ├── require.md      # 策划案
    └── guide.md        # 本文档
```

---

## 7. 推荐浏览器

- Chrome / Edge（最新版）
- Firefox（最新版）

需启用 JavaScript。WebRTC 对接建议使用桌面浏览器，移动端体验未专门优化。

---

## 8. 一键命令备忘

```powershell
# 安装依赖
pip install cryptography

# 启动内网 HTTPS（推荐）
powershell -ExecutionPolicy Bypass -File .\scripts\start-https.ps1

# 或 Caddy 备选
powershell -ExecutionPolicy Bypass -File .\scripts\start-caddy.ps1

# 查端口占用
netstat -ano | findstr ":8765"
```

---

*文档版本：2026-08-19 · 对应 Project Orbit phase-project-orbit*
