# Speak口說 — TOEIC 600 (B1) 行動口說練習 PWA

專為多益 TOEIC 600 分（B1 實用中級）學習者打造的行動優先英文口說 PWA，無需後端伺服器，完全在瀏覽器運作：

- **逐句跟讀與發音標色**：內建五大生活旅遊情境（含餐廳不吃牛肉與成分詢問句型），預設 `0.85x` 示範語速，辨識後即時標記綠／灰單字，點灰色字即可單獨聆聽發音。
- **AI 情境角色扮演**：串接你自備的 Gemini API Key（僅存於本機 `localStorage`），固定回傳「【自然接話】＋【TOEIC 600 優化小卡】」。
- **智慧弱點複習本**：自動收錄反覆卡關單字與收藏的 AI 優化句，支援一鍵重新挑戰、標記已熟練與 JSON 離線備份。
- **無痛快取更新**：設定頁內建一鍵清除 Service Worker 快取並重新載入，完整保留學習紀錄與 API Key。

---

## 一、部署與線上網址（GitHub Pages）

本專案所有資源皆採用相對路徑（`./`），已部署於 GitHub Pages：

- 線上網址：https://xin-77777.github.io/speak/
- 原始碼倉庫：https://github.com/xin-77777/speak

如需自行推送更新，可於專案目錄執行：

```bash
git add .
git commit -m "Update Speak PWA"
git push origin main
```

在 Repository 的 **Settings → Pages** 中，設定為 `Deploy from a branch` → `main` 分支與 `/ (root)` 根目錄即可自動發布。

> **API Key 安全建議**：前往 Google AI Studio／Google Cloud Console 為你的 Gemini API Key 設定 **HTTP Referrer 網域限制**（例如填入 `https://xin-77777.github.io/*`），避免金鑰被未授權網站使用。

---

## 二、在手機 Chrome 安裝為「Speak」App（加到主畫面）

1. 使用手機 **Chrome**（Android）或 **Safari**（iOS）開啟你的 GitHub Pages 網址。
2. **Android Chrome**：
   - 點擊右上角「⋮」選單 → 選擇 **「加到主畫面」**（或 **「安裝應用程式」**）。
   - 確認名稱為 **Speak** 並點「安裝」，桌面就會出現獨立圖示，開啟後以全螢幕直向模式運作。
3. **iOS Safari**：
   - 點擊底部「分享」圖示 → 選擇 **「加入主畫面」** → 點擊「新增」。

---

## 三、後續更新介面

未來推送新版程式碼至 GitHub Pages 後，若手機桌面版 App 仍停留在舊快取，只需打開 App 內的 **「設定 → 清除介面快取並重新載入（保留學習紀錄與 API Key）」** 即可無痛更新，不遺失任何練習紀錄。
