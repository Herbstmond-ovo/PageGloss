// Capture real PageGloss UI in a temporary Chrome or Edge (--edge) profile.
// Requires Node.js 22+, Playwright and the selected desktop browser.
// No user profile, external pages, source changes or real vocabulary is used.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const browser = require('./browser.cjs');

const project = path.resolve(__dirname, '..');
const target = path.join(project, 'docs', 'store', browser.edge ? 'edge' : '');

async function main() {
  fs.mkdirSync(target, { recursive: true });
  const { context, base } = await browser.launch({
    viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1,
    colorScheme: 'light', locale: 'zh-CN'
  });
  try {
    const page = context.pages()[0];
    const outgoing = [];
    await context.route(/^https?:\/\//, route => {
      outgoing.push(route.request().url());
      return route.abort();
    });
    await context.setOffline(true);
    await page.goto(base + 'reader.html');
    await page.evaluate(() => document.fonts.ready);
    const cdp = await context.newCDPSession(page);

    async function overlay() {
      const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
      const find = node => node.attributes?.includes('data-pagegloss')
        ? node : node.children?.map(find).find(Boolean);
      const shadow = find(root)?.shadowRoots?.[0];
      if (!shadow) return;
      const { object } = await cdp.send('DOM.resolveNode', { nodeId: shadow.nodeId });
      try {
        const { result } = await cdp.send('Runtime.callFunctionOn', {
          objectId: object.objectId, returnByValue: true,
          functionDeclaration: String(function () {
            return this.querySelector('.translation')?.textContent;
          })
        });
        return result.value;
      } finally {
        await cdp.send('Runtime.releaseObject', { objectId: object.objectId });
      }
    }

    async function capture(name, expected) {
      const deadline = Date.now() + 35000;
      let text;
      while (!(text = await overlay())?.match(expected)) {
        if (Date.now() > deadline) throw new Error('Translation not ready for ' + name);
        await page.waitForTimeout(80);
      }
      await page.waitForTimeout(350);
      const bounds = await page.locator('[data-pagegloss]').boundingBox();
      assert(bounds.x >= 0 && bounds.y >= 0);
      assert(bounds.x + bounds.width <= 1280 && bounds.y + bounds.height <= 800);
      await page.screenshot({ path: path.join(target, name), animations: 'disabled' });
      console.log(name, '1280x800', JSON.stringify(text));
    }

    const word = await page.locator('[lang=en] p').filter({ hasText: 'curiosity' }).evaluate(node => {
      const text = node.firstChild;
      const start = text.textContent.indexOf('curiosity');
      const range = document.createRange();
      range.setStart(text, start);
      range.setEnd(text, start + 'curiosity'.length);
      const rect = range.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    });
    await page.mouse.dblclick(word.x, word.y);
    await capture('screenshot-word.png', /好奇心/);
    await page.keyboard.press('Escape');
    const sentence = await page.locator('[lang=de] p').first().evaluate(node => {
      const text = node.firstChild;
      const end = text.textContent.indexOf('.') + 1;
      const range = document.createRange();
      range.setStart(text, 0);
      range.setEnd(text, 1);
      const first = range.getBoundingClientRect();
      range.setStart(text, end - 1);
      range.setEnd(text, end);
      const last = range.getBoundingClientRect();
      return { start: [first.x, first.y + first.height / 2],
        end: [last.right, last.y + last.height / 2] };
    });
    await page.mouse.move(...sentence.start);
    await page.mouse.down();
    await page.mouse.move(...sentence.end, { steps: 12 });
    await page.mouse.up();
    await capture('screenshot-sentence.png', /缆车|索道/);
    assert.deepEqual(outgoing, []);
    if (!browser.edge) fs.copyFileSync(path.join(project, 'extension', 'icons', '128.png'), path.join(target, 'icon-128.png'));
    console.log('No outgoing HTTP(S) requests. Temporary profile closed on exit.');
  } finally {
    await context.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
