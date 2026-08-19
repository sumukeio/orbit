# plan_project-orbit

## Milestones
1. 静态壳 + 深空引擎 + 黑匣子
2. 平面图编织 / 解绳 / AES-GCM Hash
3. PeerJS 引力微游戏 + 战报
4. HUD 瑞士排版整合与文档回写

## Scope
`xg/index.html` + `css/` + `js/` 纯前端。PeerJS `1.5.4` CDN，Tailwind CDN。

## Priorities
P0 三种模式可玩且视觉达标；P1 音效/截图；P2 移动端精细手势。

## Risks
- 公用 PeerJS 信令不稳 → 超时提示并允许重新发起。
- URL Hash 过长 → 坐标归一化到 4 位小数。
- 交点漏检 → 共端点不计交叉；端点容差。

## Rollback
删除 `index.html`/`css`/`js` 即可，无后端状态。
