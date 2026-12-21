async function instructions() {
  const { enabled, trigger } = await chrome.storage.local.get(Gloss.defaults);
  const keys = await chrome.commands.getAll();
  const shortcut = keys.find(key => key.name === 'translate-selection')?.shortcut;
  const help = {
    auto: '双击单词或拖选句子，即可查看中文译文',
    click: '选中单词或句子后，点击旁边的「翻译」',
    key: shortcut ? '选中单词或句子后，按 ' + shortcut + ' 查看译文' : '请在 ' + Gloss.shortcutsPage() + ' 设置翻译快捷键'
  };
  document.getElementById('guide').textContent = enabled ? help[trigger] : '划词已暂停，请点击工具栏的页边译图标开启';
}
instructions();
chrome.storage.onChanged.addListener(instructions);
