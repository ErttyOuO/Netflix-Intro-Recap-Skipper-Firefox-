<div align="center">
  <img src="images/icon-128.png" alt="Netflix + 動畫瘋自動播放助手" width="96">

# Netflix + 動畫瘋自動播放助手

**想跳過片頭，也想留下片尾彩蛋？兩個平台可以分開設定。**

[![Firefox Add-ons](https://img.shields.io/amo/v/netflix%E8%88%87%E5%8B%95%E7%95%AB%E7%98%8B%E8%87%AA%E5%8B%95%E6%92%AD%E6%94%BE?label=Firefox%20Add-ons)](https://addons.mozilla.org/zh-TW/firefox/addon/netflix%E8%88%87%E5%8B%95%E7%95%AB%E7%98%8B%E8%87%AA%E5%8B%95%E6%92%AD%E6%94%BE/)
[![Version](https://img.shields.io/badge/version-2.2.18-blue)](CHANGELOG.md)
[![Manifest](https://img.shields.io/badge/Firefox-Manifest%20V2-orange)](manifest.json)
[![動畫瘋模組授權](https://img.shields.io/badge/Bahamut-MIT-green)](BAHAMUT-LICENSE.txt)

[Firefox Add-ons 安裝](https://addons.mozilla.org/zh-TW/firefox/addon/netflix%E8%88%87%E5%8B%95%E7%95%AB%E7%98%8B%E8%87%AA%E5%8B%95%E6%92%AD%E6%94%BE/) · [Netflix](#netflix) · [動畫瘋](#動畫瘋) · [備份與還原](#備份與還原) · [更新紀錄](CHANGELOG.md)
</div>

## Netflix

播放時，點字幕旁的 **齒輪** 就能調整跳過規則。設定會和 Firefox 工具列同步，下一次播放也會沿用。

![Netflix 播放器底部的齒輪與展開的快速設定](docs/showcase/gear.png)

<sub>Firefox 中的擴充功能實際介面。播放器、播放狀態與下方動畫瘋通知使用本機模擬情境。背景取自 [NASA／William Anders〈地出〉](https://commons.wikimedia.org/wiki/File:Space_topic_image.jpg)。</sub>

<details>
<summary><strong>從 Firefox 工具列設定 Netflix</strong></summary>

<img src="docs/showcase/netflix.png" width="380" alt="Netflix 工具列面板與本頁自動處理次數">

片頭、前情提要和下一集各有獨立開關。當 Netflix 顯示對應按鈕時，助手會依設定操作。想保留前情提要，就只關掉「自動跳過前情提要」。

「自動繼續播放」預設關閉。開啟後，助手會處理「仍在觀看嗎？」提示。也可以單獨關閉跳過通知。

</details>

## 動畫瘋

第一次看一部作品時，手動快轉一次，讓助手記下片頭或片尾。下一集遇到相同畫面時，就能依照你保存的範圍跳過。

<table>
<tr><td width="46%"><img src="docs/showcase/bahamut.png" alt="動畫瘋頁籤中的學習、自動跳過與換集設定"></td>
<td valign="top">
<h3>先記下要跳過的片段</h3>
<p>從 Firefox 工具列打開「動畫瘋」，開啟「片頭快轉學習」或「片尾快轉學習」。</p>
<p>從片段開頭快轉到想繼續看的地方，確認播放器上的學習提示並儲存。換了主題曲，也可以為同一部作品再存一組。</p>
<h3>下一集自動辨識</h3>
<p>開啟對應的自動跳過選項。助手會在<b>前 10 分鐘</b>比對片頭，在<b>最後 6 分鐘</b>比對片尾。</p>
<h3>要看片尾彩蛋時</h3>
<p>倒數時在影片上移動滑鼠，就能取消這次跳過。也可以只開啟片頭功能。</p>
</td></tr>
</table>

### 跳早了怎麼辦？

| 在通知消失前撤銷 | 等片頭真的開始再跳 |
| :---: | :---: |
| ![已跳過片頭，按跳回去撤銷](docs/showcase/undo.png) | ![手動跳過已學習的 1 分 30 秒](docs/showcase/skip.png) |
| 在 **3 秒內** 按「跳回去」，回到剛才的位置。 | 撤銷後，本集前 10 分鐘可手動跳過。圖中會從按下時往後跳 **90 秒**。 |

<details>
<summary><strong>片尾後還有預告，什麼時候會換集？</strong></summary>

助手會計算學習的片尾終點到影片結束還有幾秒，無法辨認內容是預告或彩蛋。

- **剩下 30 秒以內**，倒數 3 秒後跳到最後一秒，讓影片自然播完。
- **剩下超過 30 秒**，倒數 3 秒跳過片尾，先播放 10 秒，再倒數 3 秒跳至片末。暫停與緩衝不計入播放時間。

以上是預設值。門檻和先播放時間都能調整為 0 至 600 秒。「播完自動換集」預設開啟。遇到每日問答時，助手會等題目和結果關閉，直到片末的「下一集」按鈕可以點擊才換集。

</details>

<details>
<summary><strong>快轉後沒有學到片頭？</strong></summary>

單次向前快轉超過 3 分鐘會視為尋找進度。儲存時需要足夠的可讀影格，若影片來源限制讀取，助手無法建立有效的比對資料。舊版單影格紀錄仍可查看或備份，但可能無法參與自動辨識。

</details>

## 備份與還原

換電腦或重裝前，從「動畫瘋」匯出 JSON。進入備份管理頁可查看各作品的片段與預覽圖，也能選取多份備份先預覽。

| 想做的事 | 選擇 |
| --- | --- |
| 加回其他裝置學過的片段 | **合併到現有資料**，只補上缺少的片段。 |
| 回到備份當時的狀態 | **完整還原**，確認後會取代現有的全部片頭與片尾資料。 |

<details>
<summary><strong>相容性、隱私與原始碼測試</strong></summary>

支援 Firefox 140 以上，使用 Manifest V2。設定與學習資料保存在 Firefox 的 `storage.local`。動畫瘋影格只在本機分頁處理，不會上傳。Netflix 和動畫瘋分別使用獨立腳本。

測試原始碼時，開啟 `about:debugging#/runtime/this-firefox`，選擇「載入暫時附加元件」，指定根目錄的 `manifest.json`，再重新整理播放頁。不同擴充功能 ID 的本機資料各自獨立。

</details>

[隱私說明](PRIVACY.md) · [專案結構](PROJECT_STRUCTURE.md) · [第三方授權](THIRD_PARTY_NOTICES.md) · [回報問題](https://github.com/ErttyOuO/Netflix-Intro-Recap-Skipper-Firefox-/issues)

<details>
<summary><strong>致謝與授權</strong></summary>

### Netflix 模組
- 原始作者：[JohnnyTseng](https://github.com/JohnnyTseng)
- 原始 Safari 專案：`SafariNflxAutoSkip`
- Firefox 維護與整合：[ErttyOuO](https://github.com/ErttyOuO)

### Toastify JS
- [apvarun/toastify-js](https://github.com/apvarun/toastify-js)
- Version 1.12.0 · MIT License

### 動畫瘋模組
動畫瘋模組沿用原專案 MIT 授權，授權文字見 [BAHAMUT-LICENSE.txt](BAHAMUT-LICENSE.txt)。

---

### 免責聲明

Netflix、巴哈姆特與動畫瘋相關名稱、商標及服務均屬其各自權利人。本專案為非官方瀏覽器擴充功能，與 Netflix 或巴哈姆特官方沒有隸屬、合作或背書關係。

</details>
