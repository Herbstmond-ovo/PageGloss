// node tools/test.cjs [--edge] [extension directory]
// All HTTP(S) responses are generated in this file.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const browser = require('./browser.cjs');

const html = '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
  '<style>body{padding:45px 100px;font:20px/1.6 Georgia}p{width:max-content}' +
  '#corner{position:fixed;bottom:0;right:0}body * {box-sizing:border-box}body button{color:red!important}</style>' +
  '<p id="word" lang="en">curiosity</p><p lang="de" id="gift">Gift</p>' +
  '<p id="english">A library is a quiet place to read.</p>' +
  '<p id="german">Die Sonne scheint und die Vögel singen.</p>' +
  '<p id="chinese">这是一段中文。</p>' +
  '<input id="input" value="private"><input type="password" value="secret">' +
  '<p id="edit" contenteditable="true">private</p>' +
  '<p id="corner">Schmetterling</p></html>';

async function until(fn, msg, timeout = 8000) {
  const start = Date.now();
  let last;
  do {
    last = await fn();
    if (last) return last;
    await new Promise(resolve => setTimeout(resolve, 55));
  } while (Date.now() - start < timeout);
  throw Error(msg);
}

test('PageGloss MV3 in ' + browser.name, { timeout: 95000 }, async t => {
  const { context, base, worker, manifest } = await browser.launch({ viewport: { width: 860, height: 670 } });
  t.after(() => context.close());
  assert.equal(worker.url(), base + 'background.js');
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, ['storage']);
  assert.equal(manifest.update_url, undefined);
  const page = context.pages()[0];
  const errors = [], external = [];
  context.on('weberror', ev => errors.push(String(ev.error())));
  context.setDefaultTimeout(5500);
  await context.route(/^https?:\/\//, route => {
    if (route.request().url() !== 'https://pagegloss.example/') {
      external.push(route.request().url());
      return route.abort();
    }
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html,
      headers: { 'content-security-policy': "script-src 'none'; object-src 'none'; connect-src 'none'" } });
  });
  await page.goto('https://pagegloss.example/');
  await context.setOffline(true);
  const cdp = await context.newCDPSession(page);
  const host = page.locator('[data-pagegloss]');
  const dbl = selector => page.locator(selector).dblclick();
  const paragraph = selector => page.locator(selector).click({ clickCount: 3 });
  const escape = () => page.keyboard.press('Escape');
  // Inspect the closed shadow root through Chrome's test protocol, without
  // exposing a testing interface to the host website.
  async function shadow(css = '.surface') {
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
    const find = node => node.attributes?.includes('data-pagegloss')
      ? node : node.children?.map(find).find(Boolean);
    const tree = find(root)?.shadowRoots?.[0];
    if (!tree) return;
    const { object } = await cdp.send('DOM.resolveNode', { nodeId: tree.nodeId });
    try {
      const { result } = await cdp.send('Runtime.callFunctionOn', {
        objectId: object.objectId, returnByValue: true, arguments: [{ value: css }],
        functionDeclaration: String(function(selector) {
          const node = this.querySelector(selector);
          if (!node) return;
          const rect = node.getBoundingClientRect();
          return { text: node.textContent, value: node.value, x: rect.x + rect.width / 2,
            y: rect.y + rect.height / 2, overflow: node.scrollWidth - node.clientWidth };
        })
      });
      return result.value;
    } finally {
      await cdp.send('Runtime.releaseObject', { objectId: object.objectId });
    }
  }
  async function waitText(pattern) {
    await until(async () => pattern.test((await shadow('.translation'))?.text || ''), 'Missing: ' + pattern);
  }
  async function shadowClick(css) {
    const el = await until(() => shadow(css), 'Missing: ' + css);
    await page.mouse.click(el.x, el.y);
  }
  async function noOverlay() {
    await page.waitForTimeout(190);
    assert.equal(await host.count(), 0);
  }
  const storage = () => worker.evaluate(() => chrome.storage.local.get(null));
  const settings = data => worker.evaluate(data => chrome.storage.local.set(data), data);

  await t.test('English word, closed overlay, bookmark, dismiss', async () => {
    await dbl('#word');
    await waitText(/好奇心/);
    assert.equal((await shadow('select')).value, 'en');
    assert.equal(await host.evaluate(h => h.shadowRoot), null);
    await shadowClick('[aria-label="加入生词本"]');
    await until(async () => (await storage())['saved:en:curiosity'], 'word was not saved');
    await escape();
    await noOverlay();
  });
  await t.test('German false friend and one-off language override', async () => {
    await dbl('#gift');
    await waitText(/毒药/);
    assert.equal((await shadow('select')).value, 'de');
    await shadowClick('select');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await waitText(/礼物/);
    await escape();
    assert.equal((await storage()).source, undefined);
  });
  await t.test('real offline English and German sentence inference', async () => {
    await paragraph('#english');
    await waitText(/图书馆/);
    await escape();
    await paragraph('#german');
    await waitText(/阳光.*鸟/);
    assert.equal((await shadow('select')).value, 'de');
    await escape();
  });
  await t.test('ignores Chinese, password fields and editors', async () => {
    for (const selector of ['#chinese', '#input', '[type=password]', '#edit']) {
      await dbl(selector);
      await noOverlay();
    }
  });
  await t.test('bottom selections leave room for the Edge mini menu', async () => {
    const corner = page.locator('#corner');
    await corner.evaluate(el => el.style.right = 'auto');
    await dbl('#corner');
    await waitText(/蝴蝶/);
    const word = await corner.boundingBox();
    const card = await host.boundingBox();
    const pointer = word.x + word.width / 2;
    assert(card.y + card.height <= word.y);
    assert(card.x >= 0 && card.x + card.width <= 860);
    if (browser.edge) assert(card.x >= pointer + 65);
    else assert(card.x <= pointer && pointer <= card.x + card.width);
    await escape();
    await corner.evaluate(el => el.style.right = '');
  });
  await t.test('near bottom right, narrow screen and dark theme', async () => {
    await page.setViewportSize({ width: 320, height: 412 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await dbl('#corner');
    await waitText(/蝴蝶/);
    const bounds = await host.boundingBox();
    assert(bounds.x >= 0 && bounds.x + bounds.width <= 320);
    assert(bounds.y >= 0 && bounds.y + bounds.height <= 412);
    assert((await shadow('.card')).overflow <= 1);
    await escape();
    await page.setViewportSize({ width: 860, height: 670 });
  });
  await t.test('click mode, keyboard mode and pause', async () => {
    await settings({ trigger: 'click' });
    await dbl('#word');
    await shadowClick('.bubble');
    await waitText(/好奇心/);
    await escape();
    await settings({ trigger: 'key' });
    await dbl('#gift');
    await noOverlay();
    await page.keyboard.press('Alt+q');
    await waitText(/毒药/);
    await settings({ enabled: false, trigger: 'auto' });
    await dbl('#word');
    await page.keyboard.press('Alt+q');
    await noOverlay();
    await settings({ enabled: true });
  });
  await t.test('new selection wins over a pending response', async () => {
    await paragraph('#german');
    await page.waitForTimeout(100);
    await dbl('#word');
    await waitText(/好奇心/);
    await page.waitForTimeout(200);
    assert.match((await shadow('.translation')).text, /好奇心/);
    await escape();
  });
  await t.test('multi-paragraph, manual, copy, language switch and limits', async () => {
    await page.setViewportSize({ width: 380, height: 600 });
    await page.goto(base + 'popup.html');
    await page.waitForSelector('#pair select');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.copied = text; } }
    }));
    await page.fill('#draft', 'The library is open today.\n\nThere are many books here.');
    await page.keyboard.press('Control+Enter');
    await page.waitForSelector('.translation');
    assert.match(await page.innerText('.translation'), /图书馆.*\n+.*书/);
    await page.getByLabel('复制译文').click();
    assert.match(await page.evaluate(() => window.copied), /图书馆.*\n\n.*书/);
    await page.selectOption('#pair select', 'de');
    await page.fill('#draft', 'Gift');
    await page.click('#submit');
    await page.getByText(/毒药/).waitFor();
    await page.getByLabel('加入生词本').click();
    await until(async () => (await page.innerText('#count')) === '2', 'bookmark count');
    await page.selectOption('#pair select', 'auto');
    await page.getByText(/礼物/).waitFor();
    await page.fill('#draft', 'x'.repeat(2001));
    await page.click('#submit');
    await page.getByText(/一次最多/).waitFor();
    await page.click('#clear');
    assert.equal(await page.inputValue('#draft'), '');
  });
  await t.test('saved list, search, remove, undo, export, persistence', async () => {
    await page.click('#savedTab');
    assert.equal(await page.locator('.entry').count(), 2);
    await page.fill('#query', '好奇');
    assert.equal(await page.locator('.entry').count(), 1);
    await page.getByLabel('取消收藏').click();
    await page.waitForSelector('#undo button');
    await page.click('#undo button');
    await page.waitForSelector('.entry');
    await page.fill('#query', '');
    const downloadEvent = page.waitForEvent('download');
    await page.click('#export');
    const download = await downloadEvent;
    const csv = fs.readFileSync(await download.path(), 'utf8');
    assert.match(csv, /curiosity/);
    assert.match(csv, /毒药/);
    await page.reload();
    await page.waitForSelector('#pair select');
    assert.equal(await page.innerText('#count'), '2');
    assert.equal(await page.evaluate(() => Vocabulary.toCSV([
      { source: 'en', text: '=word', translation: '单词', date: Date.now() }
    ]).includes('"\'=word"')), true);

    // A CSV exported by this browser must also work after a clean install.
    await worker.evaluate(() => chrome.storage.local.clear());
    await until(async () => (await page.innerText('#count')) === '0', 'saved list not cleared');
    await page.click('#savedTab');
    const chooser = page.waitForEvent('filechooser');
    await page.click('#import');
    await (await chooser).setFiles(await download.path());
    await page.getByText('已导入 2 条。').waitFor();
    assert.equal(await page.locator('.entry').count(), 2);
    assert.match((await storage())['saved:en:curiosity'].translation, /好奇/);
  });
  await t.test('merge Chrome 1.0 CSV offline without overwriting saved translations', async () => {
    const header = '"语言","原文","中文释义","收藏时间"\r\n';
    const legacy = '\uFEFF' + header +
      '"英语","curiosity","不覆盖","2026/1/2 10:21:13"\r\n' +
      '"德语","Schmetterling","蝴蝶","2026/1/2 10:21:12"\r\n' +
      '"英语","He said, ""Hello!""","他说，\n你好！","2026/1/2 10:21:11"\r\n';
    const upload = text => page.locator('#csvFile').setInputFiles({
      name: 'PageGloss.csv', mimeType: 'text/csv', buffer: Buffer.from(text)
    });
    await upload(legacy);
    await page.getByText('已导入 2 条，跳过 1 条重复收藏。').waitFor();
    const merged = await storage();
    assert.match(merged['saved:en:curiosity'].translation, /好奇/);
    assert.equal(merged['saved:de:Schmetterling'].translation, '蝴蝶');
    assert.equal(merged['saved:en:He said, "Hello!"'].translation, '他说，\n你好！');
    await upload(legacy);
    await page.getByText('已导入 0 条，跳过 3 条重复收藏。').waitFor();
    await upload(header + '"英语","forest","森林","2026/1/2 10:21:10"\r\n"broken');
    await page.getByText('请使用页边译导出的完整 CSV 文件。').waitFor();
    assert.deepEqual(await storage(), merged);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  });
  await t.test('toolbar shortcut opens the current browser’s extension settings', async () => {
    const address = (browser.edge ? 'edge' : 'chrome') + '://extensions/shortcuts';
    const opened = context.waitForEvent('page', { timeout: 8000 });
    await page.locator('#shortcut').click();
    const settingsPage = await opened;
    await settingsPage.waitForURL(address, { timeout: 8000 });
    await settingsPage.close();
    await page.bringToFront();
  });
  await t.test('sample page and zero outgoing web requests', async () => {
    await page.setViewportSize({ width: 1024, height: 840 });
    await page.goto(base + 'reader.html');
    await paragraph('[lang=de] p:first-of-type');
    await waitText(/缆车|索道/);
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
  });
});
