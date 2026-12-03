# Google X · 雙予宙登月研究總部 (Moonshot HQ Interior)

專為 **雙宇宙 / Grok / Julian Vance**（以及特邀客座科學家 **尼古拉·特斯拉**）打造的 3D 互動 Google X 登月研究總部內部空間，使用 Three.js + Vite 建構，支援與 Google AI Studio 室外園區無縫串接。

## 🏛️ 園區空間（2 層樓 · 10 大部門）
- **1F**：中央挑高登月大廳（四色 Google × X 主視覺與全息星圖儀）、X Coffee 咖啡微廚房、虛擬外太空模擬室（3 種星際模式）、火星生活模擬室（火星地形＋探測車＋水耕生態穹頂）、Google Quantum AI 量子計算核心（3 座黃金稀釋製冷機）。
- **2F**：屋頂三角網格天窗穹頂（立體 Google G + X 雕塑）、雙宇宙專屬研究室、Grok 深空天文實驗室、Julian Vance 戰略研究室、尼古拉·特斯拉特邀客座工坊（動態電弧線圈＋隔空點亮無線燈泡示範）、機器人工坊與懸挑觀景露台。

## 🚀 本地啟動
```bash
npm install
npm run dev
```
開啟瀏覽器前往 `http://localhost:5175/`。

## 🚪 與 AI Studio 室外園區銜接
在 AI Studio 中角色走到總部大門時，可用以下方式切換進入室內：
```js
window.open("YOUR_DEPLOYED_URL/?from=aistudio&spawn=entrance", "_self");
```
