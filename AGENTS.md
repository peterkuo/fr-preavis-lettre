# fr-preavis-lettre 專案規則

此為獨立的 GitHub Pages Web App。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先，協作與交接使用繁體中文。

## 本專案分類與地區例外

- **地區代碼（ISO 3166-1 alpha-2）**：`FR`（`(A)` 類硬地區限定 App，頁面主容器標記 `data-region="FR"`，公開清單同步標記 `data-region="FR"`）。
- **介面語系豁免（Beta 與 (A) 類規則）**：依 `../webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，本工具內文 UI 只提供目標國母語（`fr`）＋英文（`en`），其餘語系安全回退至 `en`；對外產出的正式退租信函（*Lettre de congé*）固定使用正式法文，以符合法國房東／仲介實務。
- **公開清單名稱**：`tools/directory-names.json` 仍維持完整 18 語系簡短名稱並附註 `(FR)` / 適用地區。
- **Beta 標記**：初版標記為 `v001 · Beta`（`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`）。轉正式版前須補齊 5 角色黑盒假人驗貨（Persona QA）。
- **法規依據與免責**：依據 *Loi n° 89-462 du 6 juillet 1989*（Art. 15 I、22、25-8，經 Loi Alur 與 Loi Macron 修訂）、*Décret n° 2013-392*、*Décret n° 2023-822* 及 *Art. 641 CPC*；結果區與「？」說明明確標示「僅供本機試算參考，非正式法律意見」。
