// The 1.0 CSV format quotes every field, including multi-line translations.
const Vocabulary = (() => {
  const header = ['语言', '原文', '中文释义', '收藏时间'];
  const sources = new Map([['英语', 'en'], ['德语', 'de']]);
  const formula = /^'*\s*[=+@-]/;

  function field(value) {
    const safe = formula.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  }

  function toCSV(entries) {
    const rows = [header, ...entries.map(item => [
      Gloss.languages[item.source], item.text, item.translation, new Date(item.date).toLocaleString('zh-CN')
    ])];
    return '\uFEFF' + rows.map(row => row.map(field).join(',')).join('\r\n');
  }

  function invalid() {
    throw new SyntaxError('请使用页边译导出的完整 CSV 文件。');
  }

  function* rows(text) {
    // The sticky matcher advances across quoted newlines and escaped quotes.
    const cell = /"((?:[^"]|"")*)"(,|\r?\n|$)/y;
    let row = [];
    while (cell.lastIndex < text.length) {
      const match = cell.exec(text);
      if (!match || row.length === header.length) invalid();
      const value = match[1].replaceAll('""', '"');
      row.push(value.startsWith("'") && formula.test(value) ? value.slice(1) : value);
      if (match[2] !== ',') {
        if (row.length !== header.length) invalid();
        yield row;
        row = [];
      }
    }
    if (row.length) invalid();
  }

  async function importFile(file) {
    if (file.size > chrome.storage.local.QUOTA_BYTES) {
      throw new RangeError('CSV 文件超过本机生词本的存储上限。');
    }
    const records = rows((await file.text()).replace(/^\uFEFF/, ''));
    const columns = records.next().value;
    if (!columns || !header.every((label, i) => columns[i] === label)) invalid();
    const pending = Object.create(null);
    let total = 0;
    for (const [language, original, translation, timestamp] of records) {
      const source = sources.get(language);
      const text = Gloss.clean(original);
      const date = Date.parse(timestamp);
      if (!source || !Gloss.canTranslate(text) || text.length > Gloss.limit ||
          !translation.trim() || !Number.isFinite(date)) invalid();
      const entry = { source, text, translation, date };
      pending[Gloss.key(entry)] ??= entry;
      total++;
    }
    // Validate the entire file before a single write. Local entries win.
    const existing = await chrome.storage.local.get(Object.keys(pending));
    for (const key of Object.keys(existing)) delete pending[key];
    const added = Object.keys(pending).length;
    if (added) await chrome.storage.local.set(pending);
    return { added, skipped: total - added };
  }

  return { toCSV, importFile };
})();
