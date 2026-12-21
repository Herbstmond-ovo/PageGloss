installGlossStyles(document);
const { el, icon, button } = GlossView;
const $ = id => document.getElementById(id);
const draft = $('draft');
const output = $('output');
const prefs = { ...Gloss.defaults };
let revision = 0, currentResult, entries = [], undoTimer;

for (const item of document.querySelectorAll('[data-icon]')) {
  item.append(icon(item.dataset.icon, item.closest('#empty') ? 24 : 16));
}
$('homeTab').prepend(icon('translate', 17));
$('savedTab').prepend(icon('bookmark', 17));

function tab(saved) {
  $('homeTab').setAttribute('aria-pressed', !saved);
  $('savedTab').setAttribute('aria-pressed', saved);
  $('home').hidden = saved;
  $('saved').hidden = !saved;
  if (saved) renderList();
  window.scrollTo(0, 0);
}
$('homeTab').onclick = () => tab(false);
$('savedTab').onclick = () => tab(true);

function updatePrefs() {
  $('state').textContent = prefs.enabled ? '划词已开启' : '划词已暂停';
  $('enabled').checked = prefs.enabled;
  for (const btn of $('triggers').children) btn.setAttribute('aria-pressed', btn.dataset.mode === prefs.trigger);
}

async function change(name, value) {
  prefs[name] = value;
  updatePrefs();
  await chrome.storage.local.set({ [name]: value });
}
$('enabled').onchange = e => change('enabled', e.target.checked);
for (const btn of $('triggers').children) btn.onclick = () => change('trigger', btn.dataset.mode);
chrome.commands.getAll().then(list => {
  const key = list.find(command => command.name === 'translate-selection')?.shortcut;
  const target = $('shortcut');
  target.title = '设置翻译快捷键 · ' + Gloss.shortcutsPage();
  target.replaceChildren(key ? '翻译选区 ' : '设置翻译快捷键');
  if (key) key.split('+').forEach((part, i) => {
    if (i) target.append(' + ');
    target.append(el('kbd', '', part));
  });
});
$('shortcut').onclick = async () => {
  const url = Gloss.shortcutsPage();
  try { await chrome.tabs.create({ url }); }
  catch { $('shortcut').textContent = url; }
};

function resetOutput() {
  if ($('submit').disabled) chrome.runtime.sendMessage({ type: 'cancel' }).catch(() => {});
  revision++;
  currentResult = undefined;
  output.hidden = true;
  output.replaceChildren();
  $('submit').disabled = false;
  $('clear').hidden = !draft.value;
  $('length').textContent = draft.value.length.toLocaleString('en-US') + ' / 2,000';
  $('length').classList.toggle('exceeded', draft.value.length > Gloss.limit);
}

async function manual() {
  const text = Gloss.clean(draft.value);
  if (!text) return draft.focus();
  const id = ++revision;
  output.hidden = false;
  output.replaceChildren(GlossView.loading());
  $('submit').disabled = true;
  currentResult = undefined;
  try {
    if (draft.value.length > Gloss.limit) throw new Error('一次最多翻译 2,000 个字符，请缩短原文。');
    if (!Gloss.canTranslate(text)) throw new Error('请输入英语或德语单词、短句或段落。');
    const entry = await Gloss.translate(text, prefs.source);
    if (id !== revision) return;
    const saved = await Gloss.isSaved(entry);
    if (id !== revision) return;
    const view = GlossView.result(entry, saved, false);
    $('length').textContent = Gloss.languages[entry.source] + ' · ' + draft.value.length.toLocaleString('en-US') + ' / 2,000';
    currentResult = { entry, view };
    output.replaceChildren(view.section);
  } catch (error) {
    if (id === revision) output.replaceChildren(GlossView.failure(error.message));
  } finally {
    if (id === revision) {
      $('submit').disabled = false;
      output.scrollIntoView({ block: 'nearest' });
    }
  }
}
draft.oninput = resetOutput;
draft.onkeydown = event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    if (!$('submit').disabled) manual();
  }
};
$('clear').onclick = () => {
  draft.value = '';
  resetOutput();
  draft.focus();
};
$('manual').onsubmit = event => {
  event.preventDefault();
  manual();
};

function renderList() {
  const keyword = $('query').value.toLowerCase().trim();
  const list = entries.filter(item => (item.text + '\n' + item.translation).toLowerCase().includes(keyword));
  $('empty').hidden = list.length > 0;
  $('empty').querySelector('strong').textContent = keyword ? '没有匹配的收藏' : '还没有收藏';
  $('empty').querySelector('p').hidden = !!keyword;
  const container = $('entries');
  container.replaceChildren();
  let visible = 0;
  function more() {
    const batch = list.slice(visible, visible + 40);
    for (const entry of batch) {
      const row = el('div', 'entry');
      const term = el('button', 'term-info');
      term.setAttribute('aria-expanded', 'false');
      term.title = '展开或收起释义';
      const title = el('strong', '', entry.text);
      title.prepend(el('small', '', entry.source.toUpperCase()));
      term.append(title, el('span', 'gloss', entry.translation));
      term.onclick = () => term.setAttribute('aria-expanded', term.getAttribute('aria-expanded') !== 'true');
      row.append(term, button('取消收藏', 'bookmark', async () => {
        await Gloss.save(entry, false);
        $('undo').hidden = false;
        clearTimeout(undoTimer);
        undoTimer = setTimeout(() => { $('undo').hidden = true; }, 5000);
        $('undo').querySelector('button').onclick = async () => {
          await Gloss.save(entry, true);
          $('undo').hidden = true;
        };
      }));
      container.append(row);
    }
    visible += batch.length;
  }
  more();
  container.onscroll = () => {
    if (visible < list.length && container.scrollHeight - container.scrollTop < container.clientHeight + 80) more();
  };
}
$('query').oninput = renderList;

async function refreshList() {
  const storage = await chrome.storage.local.get(null);
  entries = Object.keys(storage).filter(k => k.startsWith('saved:')).map(k => storage[k]).sort((a, b) => b.date - a.date);
  $('count').textContent = entries.length;
  $('export').disabled = !entries.length;
  if (!$('saved').hidden) renderList();
}

$('import').onclick = () => $('csvFile').click();
$('csvFile').onchange = async () => {
  const file = $('csvFile').files[0];
  if (!file) return;
  $('csvFile').value = '';
  const message = $('transfer');
  message.hidden = false;
  message.textContent = '正在导入生词本…';
  $('import').disabled = true;
  try {
    const { added, skipped } = await Vocabulary.importFile(file);
    $('query').value = '';
    await refreshList();
    message.textContent = '已导入 ' + added + ' 条' + (skipped ? '，跳过 ' + skipped + ' 条重复收藏' : '') + '。';
  } catch (err) {
    message.textContent = err instanceof RangeError || err instanceof SyntaxError
      ? err.message : '导入失败，请检查文件和浏览器存储空间。';
  } finally {
    $('import').disabled = false;
  }
};

$('export').onclick = () => {
  const csv = Vocabulary.toCSV(entries);
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = el('a');
  link.href = url;
  link.download = '页边译-生词本.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (Object.keys(changes).some(k => k.startsWith('saved:'))) refreshList();
  if (currentResult) {
    const change = changes[Gloss.key(currentResult.entry)];
    if (change) currentResult.view.showSaved(!!change.newValue);
  }
});
chrome.storage.local.get(Gloss.defaults).then(values => {
  Object.assign(prefs, values);
  updatePrefs();
  $('pair').prepend(GlossView.languageSelect(prefs.source, source => {
    change('source', source);
    if (!output.hidden) manual();
  }));
});
refreshList();
