importScripts('vendor/bergamot-translator.js', 'engine.js', 'shared.js', 'lexicon.js');

// Keep text below the decoder's batch size, preferring sentence and word boundaries.
function splitText(text, source) {
  const chunks = [];
  const segmenter = new Intl.Segmenter(source, { granularity: 'sentence' });
  for (const { segment } of segmenter.segment(text)) {
    let remaining = segment.trim();
    while (remaining.length > 360) {
      const boundary = remaining.lastIndexOf(' ', 360);
      const end = boundary > 100 ? boundary : 360;
      chunks.push(remaining.slice(0, end));
      remaining = remaining.slice(end).trim();
    }
    if (remaining) chunks.push(remaining);
  }
  return chunks;
}

function punctuation(text) {
  return text.replace(/([\u3400-\u9fff])[,.!?:;](?=\s|[\u3400-\u9fff]|$)/g, match => {
    return match[0] + '，。！？：；'[',.!?:;'.indexOf(match[1])];
  }).replace(/([，。！？：；]) +(?=[\u3400-\u9fff])/g, '$1');
}

const pending = new Map();
async function translate(message, isCurrent) {
  const { text, hint, source: requested } = message;
  if (typeof text !== 'string' || !Gloss.canTranslate(text) || text.length > Gloss.limit ||
      !Object.hasOwn(Gloss.languages, requested)) {
    return { error: '请选择不超过 2,000 个字符的英语或德语。' };
  }
  const { source, translation, phonetic, lemma, fallback } = await Lexicon.lookup(text, requested, hint);
  if (translation) return { source, text, translation, phonetic, lemma, dictionary: true };

  const paragraphs = [];
  for (const line of text.split('\n')) {
    const parts = [];
    for (const chunk of splitText(line, source)) {
      if (!isCurrent()) return { error: '已取消翻译' };
      const translated = Lexicon.phrase(chunk, source) || await PageGlossEngine.translate(chunk, source);
      parts.push(punctuation(translated || chunk));
      // Yield between sentences so that a new selection can cancel the rest.
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    paragraphs.push(parts.join(''));
  }
  const result = paragraphs.join('\n').trim();
  if (!/[\u3400-\u9fff]/.test(result)) {
    if (fallback) return { source, text, translation: fallback, dictionary: true };
    return { error: '没有找到合适的中文释义。试试切换原文语言，或多选几个词。', source };
  }
  return { source, text, translation: result, dictionary: false };
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  const id = sender.documentId || sender.url;
  if (message?.type === 'shortcut') {
    chrome.commands.getAll().then(commands => {
      respond(commands.find(command => command.name === 'translate-selection')?.shortcut || '');
    });
    return true;
  }
  if (message?.type === 'cancel') {
    pending.delete(id);
    return false;
  }
  if (message?.type !== 'translate') return false;
  const ticket = Symbol();
  const current = () => pending.get(id) === ticket;
  pending.set(id, ticket);
  translate(message, current)
    .then(respond, () => respond({ error: '离线翻译暂时不可用，请重试。若持续失败，请重新加载扩展。' }))
    .finally(() => { if (current()) pending.delete(id); });
  return true;
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'translate-selection' || !tab?.id) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'translate-selection' });
  } catch {
    // The bundled reader is an extension page, not a content script.
    await chrome.runtime.sendMessage({ type: 'translate-selection' }).catch(() => {});
  }
});
