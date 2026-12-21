<h1 align="center">页边译 · PageGloss</h1>

<p align="center">
  在 Microsoft Edge 或 Google Chrome 里选中英语或德语，原文旁就会显示简体中文译文。<br>
  <sub>桌面版浏览器　·　完全离线　·　无需账号或 API 密钥</sub>
</p>

<p align="center">
  <a href="https://github.com/Herbstmond-ovo/PageGloss/releases/download/v1.1.0/PageGloss-Edge-1.1.0.zip"><strong>下载 Edge 版 ↓</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/Herbstmond-ovo/PageGloss/releases/download/v1.1.0/PageGloss-Chrome-1.1.0.zip"><strong>下载 Chrome 版 ↓</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/Herbstmond-ovo/PageGloss/releases/tag/v1.1.0">v1.1.0 版本说明</a>
  &nbsp; · &nbsp;
  <a href="#划词试读">划词试读</a>
  &nbsp; · &nbsp;
  <a href="#隐私与权限">隐私与权限</a>
</p>

## 安装

下载对应浏览器的 ZIP，解压到方便长期保留的位置。每个安装包约 65 MB，包含完整词典和翻译模型，解压后约占 93 MB。

| 浏览器 | 在地址栏打开 | 开启模式并加载 | 在工具栏固定 |
| --- | --- | --- | --- |
| **Microsoft Edge** | `edge://extensions/` | 开启「开发人员模式」，点「加载解压缩的扩展」 | 打开拼图菜单，点「页边译」旁的眼睛图标 |
| **Google Chrome** | `chrome://extensions/` | 开启「开发者模式」，点「加载未打包的扩展程序」 | 打开拼图菜单，点亮「页边译」旁的图钉 |

加载时选择**直接包含 `manifest.json` 的文件夹**。固定后，点击绿色书本图标，打开「划词试读」。也可以刷新本页，直接在下方试译。

> 请保留扩展所在的文件夹，并保持开发者模式开启。关闭该模式可能会停用本地扩展。

## 划词试读

双击单词，或拖选一整句。读完按 <kbd>Esc</kbd>，也可以点击页面空白处收起译文。

| 语言 | 选中这段原文 | 中文释义 |
| :--- | :--- | :--- |
| 英语 | *curiosity* | 好奇心，求知欲 |
| 德语 | *Schmetterling* | 蝴蝶 |
| 德语 | *Die Bibliothek ist heute geöffnet.* | 图书馆今天开放。 |

**同一个拼写，两种含义。** 选中 *Gift*，在浮窗左上角切换英语和德语。英语里的 *gift* 是「礼物」，德语里的 *Gift* 是「毒药」。这次切换只影响当前选区。

点击浮窗里的「收藏」，就能把原文和译文放进**生词本**。可以用原文或中文释义搜索。

## 在浏览器之间迁移生词本

Edge 和 Chrome 分别在本机保存收藏。要把 Chrome 里的生词带到 Edge，可以按这两步操作。

1. 在 Chrome 里点击「页边译 → 生词本 → 导出」，保留下载的 CSV 文件。旧版 v1.0.0 导出的文件也能用。
2. 在 Edge 版的「生词本」里点「导入」，选择刚才的 CSV。同一语言下原文相同的条目会跳过，已有译文会保留。

反向迁移时，在 Chrome v1.1.0 或更高版本中导入即可。CSV 内含原文与译文，请妥善保管。两个浏览器之间没有自动同步。

## 阅读设置

点击工具栏的绿色书本图标，选择适合自己的翻译方式。

| 方式 | 如何触发 | 适合的场景 |
| :--- | :--- | :--- |
| **选中即译** | 松开鼠标即显示译文，默认开启 | 连续阅读外文文章 |
| **点击翻译** | 选中后点击旁边的「翻译」按钮 | 经常需要复制原文 |
| **仅快捷键** | 选中后按 <kbd>Alt</kbd> + <kbd>Q</kbd> | 希望阅读时少一些弹窗 |

点击弹窗右下角的快捷键，就能打开对应浏览器的设置页。Edge 使用 `edge://extensions/shortcuts`，Chrome 使用 `chrome://extensions/shortcuts`。阅读单一语言的书籍时，也可以把「自动识别」固定为英语或德语。

[查看工具栏设置](docs/popup.png)　·　[查看手动翻译](docs/manual.png)

## 隐私与权限

- **网页访问**　扩展在普通 HTTP 和 HTTPS 网页上读取选区、判断语言并显示浮窗，跳过输入框与可编辑区域。
- **离线翻译**　词典和模型在本机运行。网页内容与选中文字不会发送到翻译服务器。
- **本地存储**　只保存偏好设置和主动收藏或导入的条目，不自动记录查询历史。卸载前请导出要保留的生词本。

[完整隐私政策](PRIVACY.md)

## 常见问题

<details>
<summary><strong>为什么有些页面不能划词？</strong></summary>

浏览器内置页面、扩展商店、内置 PDF 阅读器和图片不支持直接划词。如果原文可以复制，请粘贴到工具栏的翻译框，按 <kbd>Ctrl</kbd> + <kbd>Enter</kbd> 翻译。macOS 使用 <kbd>⌘</kbd> + <kbd>Enter</kbd>。

普通网页上没有反应时，先刷新页面，再检查工具栏中的划词开关和触发方式。

</details>

<details>
<summary><strong>离线翻译是怎么工作的？</strong></summary>

首次翻译整句或长时间未使用后，浏览器需要几秒钟从本地加载模型。一次最多翻译 2,000 个字符。

单词优先查词典。英语整句直接译成简体中文，德语整句经英语中转。专有名词、习语和复杂长句可能误译，建议对照原文阅读。

</details>

<details>
<summary><strong>如何从源码安装或更新？</strong></summary>

使用 GitHub 的「Code → Download ZIP」时，解压后选择 `PageGloss-main/extension/`。使用 Git 克隆时，选择仓库中的 `extension/`。两种方式都无需构建。

更新前建议先导出生词本。用新版本的扩展文件替换原目录中的文件，回到对应浏览器的扩展管理页，在「页边译」卡片上点击「重新加载」，然后刷新网页。

</details>

<details>
<summary><strong>如何验证和打包扩展？</strong></summary>

在仓库根目录执行以下命令。打包只需 Python 3 标准库。浏览器测试需要 Node.js 22+、Playwright 和对应的桌面浏览器，使用独立的临时配置。v1.1.0 已在 Windows 上的 Edge 124 和 Chrome 159 中测试。

| 命令 | 用途 |
| --- | --- |
| `node tools/test.cjs --edge` | 在 Edge 中断网验证划词、翻译、快捷键和生词本导入导出。 |
| `node tools/test.cjs` | 在 Chrome 中运行相同的测试。 |
| `python tools/package.py` | 校验模型与 WASM，生成两个 ZIP。用 `--browser edge` 或 `--browser chrome` 单独打包。 |
| `node tools/test.cjs --edge <解压后的目录>` | 测试解压后的 Edge 安装包。测试 Chrome 包时省略 `--edge`。 |
| `python tools/dictionaries.py <原始数据目录>` | 使用同一目录中的 `ecdict.csv` 和 `handedict.u8` 重建词库。 |

模型来源与校验值见 [sources.json](extension/models/sources.json)。图标原稿见 [mark.svg](tools/mark.svg)。

</details>

## 许可证与致谢

除另有标注外，页边译采用 [Mozilla Public License 2.0（MPL-2.0）](LICENSE)，允许使用、修改、分发和商用。对外分发时，请保留许可与署名声明，并确保接收者能按 MPL-2.0 获取受该许可覆盖的文件源码，包括对这些文件的修改。

第三方组件各自遵循原有许可。翻译引擎与模型来自 [Mozilla Translations](https://github.com/mozilla/translations)（MPL-2.0），英语词库基于 [ECDICT](https://github.com/skywind3000/ECDICT)（MIT），德语词库基于 [HanDeDict](https://github.com/gugray/HanDeDict)（所用数据文件标注为 CC BY-SA 3.0）。

划词交互参考了 [WebTranslate-extension](https://github.com/pminimd/WebTranslate-extension)。[查看第三方来源、署名与许可](extension/NOTICE.txt)
