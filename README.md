<h1 align="center">页边译 · PageGloss</h1>

<p align="center">
  在 Chrome 里选中英语或德语，原文旁就会显示简体中文译文。<br>
  <sub>桌面版 Chrome 116 及以上　·　完全离线　·　无需账号或 API 密钥</sub>
</p>

<p align="center">
  <a href="https://github.com/Herbstmond-ovo/PageGloss/releases/download/v1.0.0/PageGloss-1.0.0.zip"><strong>下载 v1.0.0 安装包 ↓</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/Herbstmond-ovo/PageGloss/releases/latest">版本说明</a>
  &nbsp; · &nbsp;
  <a href="#划词试读">划词试读</a>
  &nbsp; · &nbsp;
  <a href="#隐私与权限">隐私与权限</a>
</p>

## 安装

1. **解压安装包**　将 `PageGloss-1.0.0.zip` 解压到一个能长期保留的位置。词典和翻译模型都在包内，解压后约占 93 MB。
2. **加载扩展**　在 Chrome 地址栏打开 `chrome://extensions/`，开启右上角的「开发者模式」。点击「加载未打包的扩展程序」，选择**直接包含 `manifest.json` 的文件夹**。
3. **固定并试用**　点击工具栏的拼图图标，找到「页边译」并点亮图钉。刷新本页，双击下方的外文单词。

> 请保留扩展所在的文件夹，并保持开发者模式开启。关闭该模式可能会停用本地扩展。

## 划词试读

双击单词，或拖选一整句。读完按 <kbd>Esc</kbd>，也可以点击页面空白处收起译文。

| 语言 | 选中这段原文 | 中文释义 |
| :--- | :--- | :--- |
| 英语 | *curiosity* | 好奇心，求知欲 |
| 德语 | *Schmetterling* | 蝴蝶 |
| 德语 | *Die Bibliothek ist heute geöffnet.* | 图书馆今天开放。 |

**同一个拼写，两种含义。** 选中 *Gift*，在浮窗左上角切换英语和德语。英语里的 *gift* 是「礼物」，德语里的 *Gift* 是「毒药」。这次切换只影响当前选区。

点击浮窗里的「收藏」，就能把原文和译文放进**生词本**。支持用原文或中文搜索，也可以导出 CSV。

## 阅读设置

点击工具栏的绿色书本图标，选择适合自己的翻译方式。

| 方式 | 如何触发 | 适合的场景 |
| :--- | :--- | :--- |
| **选中即译** | 松开鼠标即显示译文，默认开启 | 连续阅读外文文章 |
| **点击翻译** | 选中后点击旁边的「翻译」按钮 | 经常需要复制原文 |
| **仅快捷键** | 选中后按 <kbd>Alt</kbd> + <kbd>Q</kbd> | 希望阅读时少一些弹窗 |

可以在 `chrome://extensions/shortcuts` 修改快捷键。阅读单一语言的书籍时，也可以把「自动识别」固定为英语或德语。

[查看工具栏设置](docs/popup.png)　·　[查看手动翻译](docs/manual.png)

## 隐私与权限

- **网页访问**　扩展在普通 HTTP 和 HTTPS 网页上读取选区、判断语言并显示浮窗，跳过输入框与可编辑区域。
- **离线翻译**　词典和模型在本机运行。网页内容与选中文字不会发送到翻译服务器。
- **本地存储**　只保存偏好设置和主动收藏的条目，不自动记录查询历史。卸载前请导出要保留的生词本。

[完整隐私政策](PRIVACY.md)

## 常见问题

<details>
<summary><strong>为什么有些页面不能划词？</strong></summary>

Chrome 内置页面、应用商店、内置 PDF 阅读器和图片不支持直接划词。如果原文可以复制，请粘贴到工具栏的翻译框，按 <kbd>Ctrl</kbd> + <kbd>Enter</kbd> 翻译。macOS 使用 <kbd>⌘</kbd> + <kbd>Enter</kbd>。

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

更新前建议先导出生词本。用新版本的扩展文件替换原目录中的文件，访问 `chrome://extensions/`，在「页边译」卡片上点击「重新加载」，然后刷新网页。

</details>

<details>
<summary><strong>如何验证和打包扩展？</strong></summary>

在仓库根目录执行以下命令。

| 命令 | 用途 |
| --- | --- |
| `node tools/test.cjs` | 在独立的 Chrome 测试配置中断网验证划词、翻译、快捷键和生词本。需要 Node.js 22+、Playwright 和近期版本的桌面 Chrome。 |
| `python tools/package.py` | 校验模型与 WASM，生成根目录含 `manifest.json` 的安装包。只依赖 Python 3 标准库。 |
| `node tools/test.cjs <解压后的目录>` | 验证待发布的扩展副本。 |
| `python tools/dictionaries.py <原始数据目录>` | 使用同一目录中的 `ecdict.csv` 和 `handedict.u8` 重建词库。 |

模型来源与校验值见 [sources.json](extension/models/sources.json)。图标原稿见 [mark.svg](tools/mark.svg)。

</details>

## 许可证与致谢

除另有标注外，页边译采用 [Mozilla Public License 2.0（MPL-2.0）](LICENSE)，允许使用、修改、分发和商用。对外分发时，请保留许可与署名声明，并确保接收者能按 MPL-2.0 获取受该许可覆盖的文件源码，包括对这些文件的修改。

第三方组件各自遵循原有许可。翻译引擎与模型来自 [Mozilla Translations](https://github.com/mozilla/translations)（MPL-2.0），英语词库基于 [ECDICT](https://github.com/skywind3000/ECDICT)（MIT），德语词库基于 [HanDeDict](https://github.com/gugray/HanDeDict)（所用数据文件标注为 CC BY-SA 3.0）。

划词交互参考了 [WebTranslate-extension](https://github.com/pminimd/WebTranslate-extension)。[查看第三方来源、署名与许可](extension/NOTICE.txt)
