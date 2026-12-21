(() => {
  const { el, icon, button, languageSelect } = GlossView;
  let prefs = { ...Gloss.defaults };
  let active, pending, drag, frame;
  const events = new AbortController();
  const watch = (name, fn) => window.addEventListener(name, fn, {
    capture: true, passive: true, signal: events.signal
  });

  const editor = 'input,textarea,select,[role="textbox"],[role="searchbox"],[contenteditable]:not([contenteditable="false"])';
  function editable(node) {
    return node?.isContentEditable || node?.closest?.(editor);
  }
  function inside(event) {
    return active && event.composedPath().includes(active.host);
  }

  function dismiss() {
    clearTimeout(pending);
    cancelAnimationFrame(frame);
    frame = 0;
    if (!active) return;
    active.observer.disconnect();
    active.host.remove();
    if (active.busy && chrome.runtime?.id) chrome.runtime.sendMessage({ type: 'cancel' }).catch(() => {});
    active = null;
  }

  function reposition() {
    frame = 0;
    if (!active) return;
    const { host, range } = active;
    if (!range.startContainer.isConnected || range.collapsed || !host.isConnected) return dismiss();
    const box = range.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    if (box.bottom < 0 || box.top > height || box.right < 0 || box.left > width) return dismiss();
    const { offsetWidth: w, offsetHeight: h } = host;
    const margin = 10, gap = 9;
    const below = height - box.bottom - margin - gap;
    const above = box.top - margin - gap;
    const placeBelow = h <= below || below >= above;
    let top = placeBelow ? box.bottom + gap : box.top - h - gap;
    const clamp = (n, max) => Math.max(margin, Math.min(n, max - margin));
    let left = clamp(box.left + (box.width - w) / 2, width - w);
    // Edge's native selection menu floats above the pointer, outside the DOM.
    // Leave room beside it when the card cannot fit below the selection.
    if (Gloss.edge && !placeBelow && active.pointerX != null) {
      const x = active.pointerX;
      const clearance = 70;
      if (left < x + clearance && left + w > x - clearance) {
        if (x + clearance + w <= width - margin) left = x + clearance;
        else if (x - clearance - w >= margin) left = x - clearance - w;
        else if (top >= margin + 180) top -= 180;
      }
    }
    host.style.setProperty('top', Math.round(clamp(top, height - h)) + 'px', 'important');
    host.style.setProperty('left', Math.round(left) + 'px', 'important');
  }
  function schedulePosition() {
    if (active && !frame) frame = requestAnimationFrame(reposition);
  }

  function mount(selection) {
    dismiss();
    const host = el('div');
    host.setAttribute('translate', 'no');
    host.setAttribute('data-pagegloss', '');
    host.setAttribute('lang', 'zh-CN');
    host.style.cssText = 'all:initial!important;position:fixed!important;z-index:2147483647!important;' +
      'display:block!important;inset:auto!important;width:max-content!important;height:auto!important;' +
      'overflow:visible!important;background:transparent!important;direction:ltr!important;pointer-events:auto!important';
    const shadow = host.attachShadow({ mode: 'closed' });
    installGlossStyles(shadow);
    const wrapper = el('div', 'surface');
    shadow.append(wrapper);
    (document.fullscreenElement || document.documentElement).append(host);
    if (host.showPopover) {
      host.popover = 'manual';
      try { host.showPopover(); } catch { host.removeAttribute('popover'); }
    }
    const observer = new ResizeObserver(schedulePosition);
    observer.observe(host);
    active = { ...selection, host, wrapper, observer, revision: 0 };
    return active;
  }

  async function show(panel, source = prefs.source) {
    if (active !== panel) return;
    const revision = ++panel.revision;
    const current = () => active === panel && revision === panel.revision;
    const card = el('div', 'card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', '页边译');
    const top = el('div', 'topline');
    const language = languageSelect(source, lang => show(panel, lang));
    top.append(icon('logo', 19), language, icon('right', 14), el('span', '', '简体中文'),
      button('关闭翻译（Esc）', 'close', dismiss));
    const content = el('div', 'content');
    content.setAttribute('aria-live', 'polite');
    card.append(top, content);
    panel.wrapper.replaceChildren(card);
    panel.entry = null;
    if (panel.text.length > Gloss.limit) {
      content.append(GlossView.failure('一次最多翻译 2,000 个字符，请缩短选区。'));
      return reposition();
    }
    content.append(GlossView.loading());
    reposition();
    panel.busy = true;
    try {
      const entry = await Gloss.translate(panel.text, source, panel.hint);
      if (!current()) return;
      const saved = await Gloss.isSaved(entry);
      if (!current()) return;
      language.querySelector('select').value = entry.source;
      panel.entry = entry;
      panel.view = GlossView.result(entry, saved);
      content.replaceChildren(panel.view.section);
    } catch (e) {
      if (!current()) return;
      content.replaceChildren(GlossView.failure(chrome.runtime?.id ? e.message : '插件已更新，请刷新网页。',
        () => show(panel, source)));
    } finally {
      if (current()) {
        panel.busy = false;
        reposition();
      }
    }
  }

  function selection() {
    const selected = window.getSelection();
    if (!selected?.rangeCount || selected.isCollapsed || editable(document.activeElement)) return;
    const range = selected.getRangeAt(0).cloneRange();
    const element = node => node.nodeType === 1 ? node : node.parentElement;
    const start = element(range.startContainer);
    if (!start || editable(start) || editable(element(range.endContainer))) return;
    const text = Gloss.clean(selected.toString());
    if (!Gloss.canTranslate(text) || !range.getClientRects().length) return;
    const declared = start.closest('[lang]')?.lang?.toLowerCase().split('-')[0] || '';
    let hint = declared;
    if (text.length < 36 && !/\s/.test(text)) {
      // Resolve homographs such as "Gift" using nearby words. Only the
      // resulting language hint leaves this content script.
      const paragraph = start.closest('p,li,blockquote,td,figcaption,h1,h2,h3,h4,h5,h6');
      const words = paragraph?.textContent.slice(0, 600).toLowerCase().match(/[a-zäöüß]+/g) || [];
      const de = words.filter(w => /^(der|die|das|den|dem|auf|ein|eine|zu|ich|du|sie|er|und|hat|ist|warum|an|sind|für|mit|von|guten|hallo|wir|wie|es|inzwischen)$/.test(w)).length;
      const en = words.filter(w => /^(the|a|i|you|this|she|he|and|is|are|for|my|your|that|to|we|it|how|of|please|they|from|hello)$/.test(w)).length;
      if (Math.abs(de - en) >= (['en', 'de'].includes(declared) ? 2 : 1)) hint = de > en ? 'de' : 'en';
    }
    return { range, text, hint };
  }

  function trigger(force, pointerX) {
    clearTimeout(pending);
    if (!chrome.runtime?.id) {
      dismiss();
      events.abort();
      return;
    }
    if (!prefs.enabled || (!force && prefs.trigger === 'key') || !document.hasFocus()) return;
    const selected = selection();
    if (!selected) return;
    if (force && active?.text === selected.text && active.wrapper.querySelector('.card')) return;
    const panel = mount({ ...selected, pointerX });
    if (!force && prefs.trigger === 'click') {
      panel.wrapper.append(button('翻译', 'translate', () => show(panel), 'bubble', true));
      reposition();
    } else {
      show(panel);
    }
  }

  // React to completed user gestures, not arbitrary page-driven selection changes.
  watch('pointerdown', event => {
    if (!event.isTrusted) return;
    drag = false;
    if (inside(event)) return;
    dismiss();
    drag = prefs.enabled && event.isPrimary && event.button === 0 && !event.composedPath().some(editable);
  });
  watch('pointerup', event => {
    if (!event.isTrusted || !drag || event.button !== 0) return;
    drag = false;
    const x = event.clientX;
    pending = setTimeout(() => trigger(false, x), 85);
  });
  watch('pointercancel', () => { drag = false; });
  watch('keydown', event => {
    if (event.key === 'Escape') dismiss();
    if (inside(event) || !event.isTrusted) return;
    if (event.shiftKey && /^(Arrow\w+|Home|End|PageUp|PageDown)$/.test(event.key)) dismiss();
    // Some Chrome environments pass the keystroke to the page directly.
    // Respect a shortcut that has been changed or unassigned by the user.
    if (prefs.enabled && event.altKey && !event.ctrlKey && !event.shiftKey && !event.metaKey &&
        event.code === 'KeyQ' && !event.repeat && !window.getSelection()?.isCollapsed && chrome.runtime?.id) {
      chrome.runtime.sendMessage({ type: 'shortcut' }).then(key => {
        if (key === 'Alt+Q' || key === '⌥Q') trigger(true);
      }).catch(() => {});
    }
  });
  watch('keyup', event => {
    if (!event.isTrusted || inside(event) || !prefs.enabled) return;
    if (event.key === 'Shift' || (event.shiftKey && /^(Arrow\w+|Home|End|PageUp|PageDown)$/.test(event.key))) {
      clearTimeout(pending);
      pending = setTimeout(() => trigger(false), 170);
    }
  });
  watch('resize', schedulePosition);
  watch('scroll', schedulePosition);
  watch('pagehide', dismiss);
  chrome.runtime.onMessage.addListener(message => {
    if (message.type === 'translate-selection') trigger(true);
  });
  chrome.storage.local.get(Gloss.defaults).then(values => { prefs = values; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const key of Object.keys(Gloss.defaults)) {
      if (changes[key]) {
        prefs[key] = changes[key].newValue ?? Gloss.defaults[key];
        dismiss();
      }
    }
    if (active?.entry && changes[Gloss.key(active.entry)]) {
      active.view.showSaved(!!changes[Gloss.key(active.entry)].newValue);
    }
  });
})();
