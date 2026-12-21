const Gloss = (() => {
  const defaults = { enabled: true, source: 'auto', trigger: 'auto' };
  const languages = { auto: '自动识别', en: '英语', de: '德语' };
  const limit = 2000;

  const edge = /\bEdg\//.test(navigator.userAgent);
  function shortcutsPage() {
    return edge ? 'edge://extensions/shortcuts' : 'chrome://extensions/shortcuts';
  }

  function clean(text) {
    return text.normalize('NFC').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b\u00ad]/g, '')
      .replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n').trim();
  }

  function canTranslate(text) {
    return /[a-zäöüß]/iu.test(text) && !/^(?:https?:\/\/|www\.|[^\s@]+@[^\s@]+\.)\S+$/i.test(text);
  }

  function key({ source, text }) {
    return 'saved:' + source + ':' + text;
  }

  async function isSaved(entry) {
    const id = key(entry);
    return Boolean((await chrome.storage.local.get(id))[id]);
  }

  async function save(entry, on) {
    if (!on) return chrome.storage.local.remove(key(entry));
    return chrome.storage.local.set({ [key(entry)]: { ...entry, date: Date.now() } });
  }

  async function translate(text, source = 'auto', hint = '') {
    const reply = await chrome.runtime.sendMessage({ type: 'translate', text, source, hint });
    if (!reply || reply.error) throw new Error(reply?.error || '翻译服务暂时不可用，请重试。');
    return reply;
  }

  return { defaults, languages, limit, edge, shortcutsPage, clean, canTranslate, key, isSaved, save, translate };
})();
