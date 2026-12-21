// Use only a fresh temporary browser profile. No access to a user's profile.
const { chromium } = require('playwright');
const { parseArgs } = require('node:util');
const path = require('node:path');

const { values, positionals } = parseArgs({
  options: { edge: { type: 'boolean' } }, allowPositionals: true
});
if (positionals.length > 1) throw Error('Expected [--edge] [extension directory]');
const name = values.edge ? 'Microsoft Edge' : 'Google Chrome';
const extension = path.resolve(positionals[0] || path.join(__dirname, '..', 'extension'));

async function launch(options) {
  // Edge 124 predates the Extensions.loadUnpacked test protocol. Its new
  // headless mode supports loading the same directory at browser startup.
  const context = await chromium.launchPersistentContext('', {
    ...options, channel: values.edge ? 'msedge' : 'chrome', headless: true,
    ignoreDefaultArgs: ['--disable-extensions', '--headless'],
    args: ['--headless=new', '--enable-unsafe-extension-debugging',
      ...(values.edge ? ['--disable-extensions-except=' + extension, '--load-extension=' + extension] : [])]
  });
  try {
    const browser = context.browser();
    const edge = await context.pages()[0].evaluate(() => /\bEdg\//.test(navigator.userAgent));
    if (edge !== !!values.edge) throw Error('Unexpected browser for ' + name);
    console.log(name, browser.version());
    const match = worker => /^chrome-extension:\/\/[a-p]{32}\/background\.js$/.test(worker.url());
    let worker;
    if (edge) {
      worker = context.serviceWorkers().find(match) ||
        await context.waitForEvent('serviceworker', { predicate: match, timeout: 2500 })
          .catch(error => { if (error.name !== 'TimeoutError') throw error; });
    }
    if (!worker) {
      const session = await browser.newBrowserCDPSession();
      const { id } = await session.send('Extensions.loadUnpacked', { path: extension });
      const loaded = w => w.url() === 'chrome-extension://' + id + '/background.js';
      worker = context.serviceWorkers().find(loaded) ||
        await context.waitForEvent('serviceworker', { predicate: loaded, timeout: 12000 });
    }
    const base = new URL('./', worker.url()).href;
    const manifest = await worker.evaluate(() => chrome.runtime.getManifest());
    if (manifest.short_name !== '页边译') throw Error('Unexpected test extension');
    return { context, base, worker, manifest };
  } catch (error) {
    await context.close();
    throw error;
  }
}

module.exports = { launch, name, edge: !!values.edge };
