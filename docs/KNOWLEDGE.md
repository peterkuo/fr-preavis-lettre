# fr-preavis-lettre 專案知識庫

> 最後壓縮日期：2026-12-26

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓法國租屋族（含當地居民與旅法外籍人士）在完全不上傳個資的前提下，10 秒內判定 1 個月（Zone Tendue／法定事由）或 3 個月退租預告期，並直接印出／複製符合 *Loi Alur* 格式的正式 LRAR 掛號退租信。

### 🏛️ 不可動憲法原則
- 屬 `(A)` 類硬地區限定 App（地區代碼 `FR`），標記 `data-region="FR"`。
- 內文 UI 採目標國母語（`fr`）＋英文（`en`），其餘語系回退 `en`；產出的正式退租信永遠維持正式法文（確保房東與仲介收受無礙）。
- 100% 本機計算與排版，姓名、地址等個人資料絕不上傳或塞入分享網址。
- 結果區與「？」說明明確標示「僅供本機試算參考，非正式法律意見」與法規依據。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Determines 1-month (Zone Tendue / special grounds) vs 3-month French rental notice period under Loi Alur and prints a formal Lettre de congé ready for registered mail (LRAR).」
- `2026-12-26`：「產品內文 UI 只做目標國母語（fr）＋英文（en），其餘語系安全回退至 en 或 fr；公開清單用的 tools/directory-names.json 仍須填齊 18 語系簡短名稱（並註明適用地區）。」

## 💡 第二層：給人看的技術真相與決策依據

- `2026-12-26`｜Zone Tendue 內建名單與官網邊界｜法國自 2023 年底擴大至逾 3,600 個市鎮，純靜態離線檔若包入全表將過大；內建巴黎（75）、近郊（92/93/94）與主要都會區快速比對作即時提示，同時在「？」與結果區明列以 `service-public.fr/simulateur/calcul/zones-tendues` 複核為準。
- `2026-12-26`｜離線單檔禁外鏈驗證｜`tools/verify.mjs` 嚴格禁止 `offline.html` 出現 `#feedback` 以外的 `href`/`src`，因此官網查核路徑採純文字呈現，不加外部超連結。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-26`｜R053 分享動機二分｜屬帶規則參數生成器，主操作區保留「Share rule / Partager la règle」僅分享 `#bail=&motif=&mode=` 規則參數，排除姓名地址個資。
- `2026-12-26`｜R099 清除防誤觸｜「Effacer / Clear」設 4.2 秒 Top Layer Undo Toast，避免誤觸洗掉已輸入地址。

### 踩坑與解法
- `2026-12-26`｜日期跨月計算｜依 *Code de procédure civile* 第 641 條採純日曆 `de date à date`（如 1/31 + 1 個月 → 2/28 或閏年 2/29），避免 JS `Date` 時區偏移。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
