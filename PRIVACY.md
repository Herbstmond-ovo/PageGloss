# 页边译隐私政策

更新于 2026 年 12 月 22 日，适用于页边译 1.0.0 和 1.1.0。Edge 支持和生词本导入自 1.1.0 起提供。

页边译帮助你把选中的英语或德语翻译成简体中文。翻译引擎、模型和词典随扩展一起安装，翻译时在本机运行。

## 翻译时使用哪些信息

- **原文**。你在网页上选中的文字，或主动输入、粘贴到翻译框的文字，会在本机用于查词和翻译。每次最多处理 2,000 个字符。
- **语言提示**。为识别英语和德语，扩展会读取选区所在元素的语言标签。遇到简短单词时，还可能在本机查看所在段落开头的最多 600 个字符。周围文字用于判断语言，不会加入生词本。
- **操作事件**。扩展响应划词、鼠标、键盘、滚动和窗口大小变化，以显示、移动或关闭译文。它不记录按键历史或操作日志，并跳过输入框、密码框和可编辑区域。

扩展不会把原文、网页内容或译文发送给开发者或翻译服务。扩展不请求浏览历史、Cookie、账号身份或位置权限，也不保存访问过的网页列表。

## 哪些信息会保留在本机

页边译使用 `chrome.storage.local` 保留以下内容。

- 划词开关、触发方式和语言偏好。
- 你主动收藏或导入的原文、译文、语言、收藏时间，以及收藏时可用的词典附加释义。

未收藏的翻译不会形成持久查询历史。手动翻译框的草稿只保留在当前弹窗中。扩展不把生词本同步到云端，也不创建用户账号。

你可以在生词本中搜索或取消收藏条目。卸载扩展会清除当前浏览器配置中该扩展的本地存储，不影响其他浏览器里的收藏。

## 导出与导入

- **导出**会生成包含全部收藏的 CSV 文件，内含语言、原文、中文释义和收藏时间。文件保存在浏览器的下载位置，由你自行管理。取消收藏或卸载扩展不会删除已导出的文件。
- **导入**只读取你在文件选择器中选定的 CSV。扩展在本机检查文件格式、跳过已有收藏，再将新条目写入当前浏览器的生词本。文件不会上传，扩展也不会自动读取其他浏览器的数据。

## 复制与朗读

点击「复制」时，扩展只向系统剪贴板写入当前译文，不读取剪贴板。系统提供相应语言的本地语音时，扩展可能显示朗读按钮。朗读仅选用浏览器标记为本地服务的语音。

## 数据共享与用途

页边译没有广告、分析统计或遥测模块。我们不接收、出售、出租或向第三方传输扩展内的原文、译文、收藏或设置，也不把这些信息用于广告、信用评估或借贷。

扩展对上述信息的处理仅用于你主动使用的划词翻译、手动翻译、朗读和生词本功能。

## GitHub 与浏览器扩展商店

访问本项目的 GitHub 页面、提交反馈或下载安装包时，GitHub 会按其自身政策处理网站访问。若访问 Chrome 网上应用店或 Microsoft Edge 加载项商店，相应服务商会按其自身政策处理访问请求。这些网站服务独立于扩展的本地翻译。

项目反馈区是公开的。提交问题时，请只提供你愿意公开的示例，不要粘贴账号密码、私密文章、个人生词本或其他敏感内容。

## 联系与更新

隐私相关问题可通过 [GitHub 项目反馈](https://github.com/Herbstmond-ovo/PageGloss/issues) 联系维护者。此政策的更新会公布在本文件，并与实际发布功能保持一致。

---

## English summary

Updated December 22, 2026, for PageGloss 1.0.0 and 1.1.0. Edge support and CSV import were introduced in 1.1.0.

PageGloss translates selected or manually entered English and German text into Simplified Chinese on the user's device. All dictionaries, translation models, JavaScript and WebAssembly are bundled with the extension.

The extension processes up to 2,000 characters per translation. For language detection, it reads the language tag around the selection and may inspect up to the first 600 characters of its paragraph. Mouse, keyboard, scroll and resize events are used to operate the translation interface. It does not keep keystroke logs and skips input fields, password fields and editable areas.

Preferences and explicitly saved or imported vocabulary entries are stored in `chrome.storage.local` in the current browser profile. Entries contain the original text, translation, language, save time and any available dictionary details. Unsaved translations are not kept as a persistent history. There is no account or cloud synchronization.

Users can remove saved entries or export their vocabulary as CSV. Import reads only the file selected by the user, validates it locally and adds new entries without replacing matching ones. The extension never uploads the file or accesses another browser's storage. Uninstalling removes local extension data from that profile. Exported CSV files remain under the user's control.

Copying writes the requested translation to the system clipboard without reading clipboard contents. Speech is offered only when a matching voice is marked as local by the browser.

No text, translations, saved entries or preferences are transmitted to the developer or translation servers. There are no ads, analytics or telemetry. We do not sell or share this information, use it for advertising, or use it for creditworthiness or lending purposes. All processing supports the translation and vocabulary functions described above.

GitHub, Chrome Web Store and Microsoft Edge Add-ons operate under their own privacy policies when you visit them. The public [project issue tracker](https://github.com/Herbstmond-ovo/PageGloss/issues) can be used to contact the maintainers. Please use non-sensitive examples when reporting problems.
