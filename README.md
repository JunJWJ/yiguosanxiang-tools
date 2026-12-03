# 一鍋三饗 旗艦店｜餐廳小工具

集中管理餐廳各項日常營運網頁工具的入口頁面，支援手機、平板與電腦瀏覽。

## 目前收錄工具

- **外場清潔表**：https://junjwj.github.io/yiguosanxiang-cleaning/
- **內場清潔表**：https://junjwj.github.io/yiguosanxiang-kitchen-cleaning/

## 日後如何新增新工具

### 方式一：永久同步給所有門市裝置（推薦）
打開 `index.html`，找到 `DEFAULT_TOOLS` 陣列並新增一筆物件即可，例如：

```js
{
  id: "daily-order",
  name: "每日叫貨表",
  url: "https://junjwj.github.io/...",
  category: "內場",
  tag: "庫存採購",
  description: "每日食材盤點與叫貨紀錄。",
  color: "indigo", // 可選: teal, amber, indigo, rose, green, slate
  icon: "package"  // 可選: sparkles, flame, clipboard, calendar, package, calculator, users, link
}
```

### 方式二：直接在網頁上新增並匯出設定碼（需管理密碼）
1. 點擊網頁右上角「**新增小工具**」或虛線新增卡片，輸入管理密碼即可在本機瀏覽器新增、編輯或刪除工具（重整網頁或點右上角「**管理已解鎖・上鎖**」即會自動重新鎖定）。
2. 點擊網頁右下角「**匯出設定碼**」，複製整段 `DEFAULT_TOOLS` 取代 `index.html` 中的設定後推送至 GitHub Pages，所有門市夥伴即可同步看到。
3. 如需修改管理密碼，請調整 `index.html` 內的 `ADMIN_PASSCODE` 設定值。
