# 一鍋三饗 旗艦店｜餐廳小工具

集中管理餐廳各項日常營運網頁工具的入口頁面，支援 **Google 試算表即時雲端同步**與**管理密碼鎖**。

- **線上網頁**：https://junjwj.github.io/yiguosanxiang-tools/
- **對應 Google 試算表**：https://docs.google.com/spreadsheets/d/1uBnbzto03VQ7ItJMfuI90wgaPSr96YpxEWbeWktZ82g/edit

## 目前收錄工具

- **外場清潔表**：https://junjwj.github.io/yiguosanxiang-cleaning/
- **內場清潔表**：https://junjwj.github.io/yiguosanxiang-kitchen-cleaning/

## 啟用 Google 試算表即時同步步驟

1. 開啟對應的 Google 試算表，點選上方選單「**擴充功能**」→「**Apps Script**」。
2. 將 [gas-backend.gs](./gas-backend.gs) 的全部程式碼複製覆蓋貼上並儲存（`Ctrl+S`）。
3. 點右上角「**部署**」→「**新增部署作業**」→ 類型選擇「**網頁應用程式**」。
4. 執行身分選擇「**我**」，誰可以存取選擇「**所有人**」→ 點「**部署**」並完成授權。
5. 複製產生的 `/exec` 網址，填入 `index.html` 的 `DEFAULT_GAS_URL` 並推送更新（或在網頁頁尾「**雲端試算表設定**」貼上）。

## 管理與安全

- 新增、編輯、刪除、調整排序與雲端設定皆受管理密碼保護（預設與 `gas-backend.gs` 伺服器端同步驗證）。
- 在試算表的 `工具清單` 分頁直接編輯，或在網頁輸入管理密碼後操作，兩邊都會即時同步。
