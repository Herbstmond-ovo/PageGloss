# 页边译

在 Chrome 网页上双击单词或拖选句子，选区旁会显示简体中文。内置英德词库和离线翻译模型，无需账号、API 密钥或本地服务器。

## 安装与试读

1. 在 GitHub 仓库首页点 **Code → Download ZIP**，将压缩包解压到一个能长期保留的位置。离线模型已包含在内，扩展本身约占 93 MB。也可以直接使用 Git 克隆仓库。
2. 在桌面版 Chrome 的地址栏输入 `chrome://extensions/`，打开右上角的「开发者模式」。
3. 点击「加载未打包的扩展程序」或「加载已解压的扩展程序」，选择 **`PageGloss-main/extension/`**。如果是 Git 克隆的目录，选择 **`PageGloss/extension/`**。确认所选文件夹里能直接看到 `manifest.json`。
4. 点击工具栏的拼图图标，找到「页边译」，点图钉固定。点绿色书本图标，再点「划词试读」，双击英语的 *curiosity* 或德语的 *Schmetterling*。
5. 刷新安装前已打开的普通网页，即可划词翻译。

请保留已加载的文件夹，并保持开发者模式开启。部分 Chrome 版本会在关闭该模式时停用本地扩展。更新时，在原位置替换扩展文件，再到扩展管理页点击「重新加载」并刷新网页。

![在双语短文中双击 curiosity，选区下方显示中文释义](docs/reading.png)

点击浮窗左上角的语言可单独重译本次选区。例如 *Gift* 在英语里是“礼物”，在德语里是“毒药”。点击页面空白处或按 `Esc` 关闭浮窗。

## 常用操作

| 需要 | 操作 |
| --- | --- |
| 选中就看到中文 | 保持默认的「选中即译」 |
| 复制内容时少受干扰 | 选择「点击翻译」，选中只显示小按钮，点击后翻译 |
| 需要时再翻译 | 选择「仅快捷键」，选中文字后按 `Alt+Q`。在 `chrome://extensions/shortcuts` 可改键 |
| 整篇都在读同一种语言 | 在工具栏将「自动识别」改为英语或德语 |
| 网页无法直接划词 | 在工具栏粘贴文字，点「翻译」或按 `Ctrl+Enter`，macOS 上按 `Command+Enter` |
| 复习单词和句子 | 在浮窗点「收藏」。在「生词本」中可按原文或译文搜索、撤销删除、导出 CSV |

![工具栏设置](docs/popup.png) ![手动翻译](docs/manual.png)

## 范围与限制

- 适用于 Chrome 116 及以上桌面版本，目标语言为简体中文，每次限 2,000 个字符。浏览器内置页面、应用商店、内置 PDF 阅读器和图片不支持直接划词。
- 单词先查词典。英语整句直接译成中文，德语整句经英语中转。短词有歧义时会结合页面语言判断，专有名词、习语和复杂长句可能误译。首次使用或浏览器回收后台进程后，模型会从本地重新加载。
- 扩展在 HTTP、HTTPS 网页上读取用户选区、绘制浮窗，跳过输入框和可编辑区。没有在线翻译请求，没有自动保存的查询历史。浏览器只在本地保留偏好和主动收藏。卸载或更换扩展目录前请导出收藏。
- 划词交互参考 [WebTranslate-extension](https://github.com/pminimd/WebTranslate-extension)。翻译采用 [Mozilla Translations](https://github.com/mozilla/translations)，词典数据来自 [ECDICT](https://github.com/skywind3000/ECDICT) 和 [HanDeDict](https://github.com/gugray/HanDeDict)。详见[第三方来源与许可](extension/NOTICE.txt)。

## 开发与验证

`extension/` 可以直接加载，无需构建或安装依赖。图标的矢量原稿保存在 `tools/mark.svg`。

- 在本目录运行 `node tools/test.cjs`。需要 Node.js 22+、Playwright 和近期版本的桌面 Chrome。测试用隔离的临时配置加载真实扩展，在本地模拟网页与断网状态下验证划词、整句推理、快捷键和生词本。复制按钮使用替代剪贴板，避免覆盖现有剪贴板。
- 运行 `python tools/package.py` 校验模型和 WASM，生成根目录带有 `manifest.json` 的安装 ZIP。可用 `node tools/test.cjs <解压后的目录>` 重新验证。
- 已附生成好的词库。如需更新，将原始 `ecdict.csv` 和 `handedict.u8` 放在同一目录，运行 `python tools/dictionaries.py <原始数据目录>`。模型源文件与校验值见 [sources.json](extension/models/sources.json)。
