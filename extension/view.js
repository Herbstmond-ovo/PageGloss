const GlossView = (() => {
  const paths = {
    logo: 'M2 5Q7 4 11 7V21Q7 18 2 19ZM13 7Q17 4 22 5V19Q17 18 13 21Z',
    close: 'M6 6L18 18M6 18L18 6',
    down: 'M6 9L12 15L18 9',
    right: 'M4 12H20M14 6L20 12L14 18',
    copy: 'M10 8h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM16 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h.5',
    bookmark: 'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',
    check: 'M4 12L9 17L20 6',
    sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14',
    shield: 'M12 2 4 5v6c0 5 3 9 8 11 5-2 8-6 8-11V5ZM8.5 11.5l2.5 2.6 4.5-4.8',
    search: 'M17 10.5a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0ZM15.5 15.5l5 5',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
    upload: 'M12 15V3m-5 5 5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
    translate: 'M2 5h13M8.5 2v3m3.5 0c-1 6-5 10-10 12m3-9c1.3 3 3.3 5.3 6 7M13 21l4.5-11L22 21m-7.5-3.5h6',
    book: 'M12 6C9 4 6 3 2 4v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2Zm0 0v14',
    outbound: 'M5 19 19 5M7 5h12v12',
    retry: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
    remove: 'M3 6h18M9 6V3h6v3m-10 0 1.4 15h11.2L19 6M10 10v7m4-7v7'
  };
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name, size = 16) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', paths[name]);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('fill', name === 'logo' ? 'currentColor' : 'none');
    svg.setAttribute('stroke', name === 'logo' ? 'none' : 'currentColor');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('stroke-width', '1.8');
    svg.append(p);
    return svg;
  }

  function button(label, symbol, action, className = 'tool', showText = false) {
    const b = el('button', className);
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label', label);
    if (symbol) b.append(icon(symbol));
    if (showText) b.append(el('span', '', label));
    b.addEventListener('click', action);
    return b;
  }

  function languageSelect(current, onChange) {
    const label = el('label', 'language');
    const select = el('select');
    select.setAttribute('aria-label', '原文语言');
    for (const [value, name] of Object.entries(Gloss.languages)) {
      select.add(new Option(name, value, false, value === current));
    }
    select.addEventListener('change', () => onChange(select.value));
    label.append(select, icon('down', 13));
    return label;
  }

  // Only expose pronunciation when a local voice in the source language exists.
  function speech(entry) {
    const synth = globalThis.speechSynthesis;
    if (!synth || entry.text.length > 160) return null;
    const voice = synth.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(entry.source));
    if (!voice) return null;
    const play = button('朗读原文', 'sound', () => {
      if (synth.speaking) return;
      const utterance = new SpeechSynthesisUtterance(entry.text);
      utterance.lang = voice.lang;
      utterance.voice = voice;
      utterance.rate = 0.92;
      utterance.onend = utterance.onerror = () => play.classList.remove('playing');
      play.classList.add('playing');
      synth.speak(utterance);
    }, 'tool audio');
    return play;
  }

  async function copy(text, container) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = el('textarea', 'copy-field');
      field.value = text;
      container.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      if (!copied) throw new Error('复制失败');
    }
  }

  function result(entry, saved, showOriginal = true) {
    const section = el('div', 'result');
    const body = el('div', 'meaning');
    if (showOriginal) {
      const brief = entry.text.length <= 30 && !entry.text.includes('\n');
      const original = el('div', brief ? 'original' : 'original sentence');
      const term = el('span', 'term', entry.text);
      term.lang = entry.source;
      original.append(term);
      const play = speech(entry);
      if (play) original.append(play);
      body.append(original);
    }
    const notes = [entry.lemma ? '原形 ' + entry.lemma : '', entry.phonetic ? '/' + entry.phonetic + '/' : ''].filter(Boolean);
    if (notes.length) body.append(el('div', 'phonetic', notes.join('  ')));
    const translation = el('div', 'translation');
    translation.lang = 'zh-CN';
    for (const line of entry.translation.split('\n')) {
      const p = el('p');
      const matches = entry.dictionary && line.match(/^([a-z]{1,7}\.)\s+(.+)$/);
      if (matches) p.append(el('span', 'pos', matches[1]), el('span', '', matches[2]));
      else p.textContent = line;
      translation.append(p);
    }
    body.append(translation);
    const footer = el('div', 'actions');
    const origin = entry.dictionary ? '离线词典' : '离线翻译';
    const note = el('span', 'origin');
    note.setAttribute('role', 'status');
    let timer;
    function notice(text) {
      clearTimeout(timer);
      note.replaceChildren(icon('shield', 14), text || origin);
      if (text) timer = setTimeout(() => notice(), 1800);
    }
    notice();
    const copyButton = button('复制译文', 'copy', async () => {
      try {
        await copy(entry.translation, section);
        copyButton.replaceChildren(icon('check'), '已复制');
        setTimeout(() => copyButton.replaceChildren(icon('copy'), '复制'), 1400);
      } catch { notice('请手动复制'); }
    });
    copyButton.append('复制');
    function showSaved(active) {
      saved = active;
      bookmark.replaceChildren(icon('bookmark'), saved ? '已收藏' : '收藏');
      bookmark.setAttribute('aria-pressed', saved);
      bookmark.title = saved ? '取消收藏' : '加入生词本';
      bookmark.setAttribute('aria-label', bookmark.title);
    }
    const bookmark = button('加入生词本', 'bookmark', async () => {
      bookmark.disabled = true;
      const next = !saved;
      try {
        await Gloss.save(entry, next);
        showSaved(next);
      } catch { notice('保存失败'); }
      finally { bookmark.disabled = false; }
    });
    showSaved(saved);
    footer.append(note, copyButton, bookmark);
    section.append(body, footer);
    return { section, showSaved };
  }

  function loading() {
    const node = el('div', 'loading', '正在离线翻译');
    node.setAttribute('role', 'status');
    node.append(el('i'), el('i'), el('i'));
    return node;
  }

  function failure(message, retry) {
    const node = el('div', 'failure');
    node.setAttribute('role', 'alert');
    node.append(el('span', '', message));
    if (retry) node.append(button('重试', 'retry', retry, 'tool', true));
    return node;
  }

  return { el, icon, button, result, languageSelect, loading, failure };
})();
