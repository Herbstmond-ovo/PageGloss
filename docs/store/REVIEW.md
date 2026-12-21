# Review information for Microsoft Edge Add-ons and Chrome Web Store

These notes apply to PageGloss 1.1.0. No test credentials, account, subscription, API key or external service are required. The extension is free.

## Single purpose

Help Chinese-speaking users read English and German text by translating a selected passage into Simplified Chinese and allowing them to save that passage with its translation in a local vocabulary list.

## Permissions and site access

`storage` stores preferences and vocabulary entries that the user explicitly saves or imports. Data is kept in `chrome.storage.local` in each browser profile. CSV import reads only a user-selected file locally. There is no cloud synchronization or automatic persistent query history.

The manifest's declarative content script matches normal HTTP and HTTPS pages, including frames. This allows selection translation on whichever article the user is reading. The script responds to user gestures, skips input fields and editable areas, and uses a closed shadow root for the translation overlay. A short language hint can be derived locally from the selected paragraph. No content is sent to a server. Restricting operation to a single site would prevent the advertised reading feature across websites.

The extension requests no `history`, `cookies`, `identity`, `tabs`, clipboard-read or location permissions. It writes to the clipboard only when the user requests a copy.

## Remote code declaration

Select no remote code. All JavaScript and WebAssembly are inside the uploaded package. The neural model resources and compressed dictionaries are also bundled. `engine.js` and `lexicon.js` fetch package resources using `chrome.runtime.getURL`. The extension content security policy limits connections to itself. No externally hosted script, model, translation API or executable code is downloaded at runtime.

`vendor/bergamot-translator.js` and its WebAssembly runtime originate from Mozilla Translations. Sources, licenses and model hashes are included in `NOTICE.txt` and `models/sources.json`.

## Privacy declaration

The extension handles website content locally for translation. The privacy policy discloses selected text, limited paragraph context for language detection, manually entered text and explicitly saved vocabulary. Do not describe the extension as never handling user data simply because it operates offline.

Review the current dashboard field definitions and disclose website content. Mouse and keyboard events are used only to operate the interface, with no activity logging. The extension does not collect account identifiers, health or financial records, authentication credentials, browsing-history lists or location as separate data categories. A passage can contain whatever information the user chooses to translate, and that passage remains local.

User data is never sold or transferred to third parties, used for unrelated purposes, or used for creditworthiness or lending. All three limited-use certifications are consistent with this version's implementation. These statements must be reassessed if an update introduces online features.

Public privacy policy is at https://github.com/Herbstmond-ovo/PageGloss/blob/main/PRIVACY.md.

## Reviewer test steps

1. Install the uploaded extension and open its toolbar popup. No login is required.
2. Click 「划词试读」 to open the bundled reader. Double-click `curiosity`. The selection overlay should show 「好奇心」.
3. Select a complete German sentence in the reader. A Simplified Chinese translation should appear beside it. Loading the local model for the first time takes a few seconds. Disconnect the network and repeat to verify local operation.
4. Open the toolbar popup. Choose German and translate `Gift`, which means poison. Change the source language to English to obtain the gift or present meaning.
5. Use 「收藏」 to save a result. Open 「生词本」, search by the original or translation, remove and undo an entry, and export the saved list as CSV. Import the same file via 「导入」 and verify that duplicates are skipped. Try a clean profile to verify that the entries are restored.
6. Change the trigger mode in the popup to 「点击翻译」. On the reader or an ordinary HTTP or HTTPS page, select a word and click the small translation button. 「仅快捷键」 mode uses the configured extension shortcut, initially Alt+Q.
7. Click the shortcut in the popup footer. Confirm that it opens the extension shortcut settings for the current browser.
8. On any newly opened ordinary article page, select English or German text. For pages open before installation, reload them first. On restricted browser and store pages, selectable text can be copied into the manual translation box.

At most 2,000 characters are translated per request. German sentences are translated through English. Names and complex sentences may be imperfect. Speech controls are offered only when the browser has a matching voice marked as local.

## Artifact verification

Each ZIP contains 37 files with the manifest at its root. Both packages use the same code and include installation instructions for the target browser. The listing documents and screenshots are separate from the installable package.

| File | SHA-256 |
| --- | --- |
| `PageGloss-Edge-1.1.0.zip` | `5f9789e982c57d712c19e2c8b59d69c52695081af103ac662a780cb00c66bd83` |
| `PageGloss-Chrome-1.1.0.zip` | `89ae45c226bdad8d28e3e9c4ff3ac6ec11cd86d0ad2fea73fbd5ae8e0135de35` |
