# change_project-orbit

## 2026-08-19 — task008 使用文档

- **Add** `docs/guide.md` 内网 Caddy HTTPS 发布、三模式玩法、FAQ、命令备忘

## 2026-08-19 — task006 黑匣子文案可编辑

- **Modify** `js/boxes.js` LOG 库读写 `localStorage(po.boxLogs)`；`updateLog` 写回当前匣并刷新 RECORDED
- **Modify** `index.html` `css/orbit.css` `js/app.js` 卡片增加「编辑文案 / 保存 / 取消」
- **验证**：编辑后关闭再开、刷新页面仍为新文案

## 2026-08-19 — task005 满屏流星 / 10 匣 / 文案库

- **Modify** `js/engine.js` 常驻约 64 条满屏细线流星（双边缘生成、场内预填），逆流时抬到 96
- **Modify** `js/boxes.js` 初始 10 个线框匣，LOGS 对齐 `docs/require.md` #011–#100
- **Modify** `index.html` `css/orbit.css` `js/app.js` 卡片展示 RECORDED / TAG / LOG
- **风险**：流星密度升高，已封顶 96 条以免掉帧

## 2026-08-19 — task001–task004 落地纯静态 Project Orbit

- **Add** `index.html` HUD 瑞士线框壳、三模式入口、黑匣子/编织/战报浮层
- **Add** `css/orbit.css` `#08080C` 底、1px 冷白线、等宽字、backdrop 卡片
- **Add** `js/engine.js` 180 星点呼吸、细线流星、角度偏移、透明度衰减、逆流开关
- **Add** `js/boxes.js` 3 线框多面体布朗运动、80px 透镜/准星/微鸣、打字机卡片
- **Add** `js/crypto.js` PBKDF2 + AES-GCM-256 Hash 打包
- **Add** `js/starmap.js` 欧氏 MST 无交叉星座、力导向打结、CCW 红点、冲击波沿边点亮
- **Add** `js/orbit.js` PeerJS `#orbit=` 弹簧阻尼光核、3s 并网、灰度定格+逆流+战报
- **Add** `js/app.js` Hash 路由与会话匣 localStorage
- **风险**：Web Crypto / 剪贴板需 localhost 或 HTTPS；PeerJS 公用信令可能超时
