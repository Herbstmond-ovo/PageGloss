// SPDX-License-Identifier: MPL-2.0
// Adapted from Mozilla's translations-engine.worker.js. See NOTICE.txt.
// The service worker owns a single WASM heap shared across tabs. The German
// model is only loaded on demand. Chrome reclaims the heap when the worker idles.
const PageGlossEngine = (() => {
  let runtime;
  const models = new Map();

  async function binary(path) {
    const response = await fetch(chrome.runtime.getURL(path));
    if (!response.ok) throw new Error('Missing bundled file: ' + path);
    return response.arrayBuffer();
  }

  async function start() {
    const wasmBinary = await binary('vendor/bergamot-translator.wasm');
    const api = await new Promise((resolve, reject) => {
      const module = loadBergamot({
        INITIAL_MEMORY: 40 * 1024 * 1024,
        wasmBinary,
        print() {},
        onAbort() { reject(new Error('Translation engine stopped')); },
        onRuntimeInitialized() { resolve(module); }
      });
    });
    return { api, service: new api.BlockingService({ cacheSize: 0 }) };
  }

  // Marian decoder options for Mozilla's quantized base-memory models.
  const config = `
    beam-size: 1
    normalize: 1.0
    word-penalty: 0
    max-length-break: 128
    mini-batch-words: 512
    workspace: 64
    max-length-factor: 2.0
    skip-cost: true
    cpu-threads: 0
    quiet: true
    quiet-translation: true
    gemm-precision: int8shiftAlphaAll
    alignment: soft
  `;

  async function createModel(api, source) {
    const vocabs = source === 'en' ? ['srcvocab', 'trgvocab'] : ['vocab'];
    const parts = ['model', 'lex', ...vocabs];
    const buffers = await Promise.all(parts.map(key => binary('models/' + source + '-' + key + '.bin')));
    const [weights, shortlist, ...vocabulary] = buffers.map((buffer, i) => {
      const memory = new api.AlignedMemory(buffer.byteLength, i === 0 ? 256 : 64);
      memory.getByteArrayView().set(new Uint8Array(buffer));
      return memory;
    });
    const list = new api.AlignedMemoryList();
    for (const memory of vocabulary) list.push_back(memory);
    return new api.TranslationModel(source, source === 'en' ? 'zh-Hans' : 'en',
      config, weights, shortlist, list, null);
  }

  function model(api, source) {
    if (!models.has(source)) models.set(source, createModel(api, source));
    return models.get(source);
  }

  async function translate(text, source) {
    try {
      const { api, service } = await (runtime ??= start());
      const english = await model(api, 'en');
      const german = source === 'de' && await model(api, 'de');
      const inputs = new api.VectorString();
      const options = new api.VectorResponseOptions();
      let responses, response;
      try {
        inputs.push_back(text);
        options.push_back({ qualityScores: false, alignment: true, html: false });
        responses = german
          ? service.translateViaPivoting(german, english, inputs, options)
          : service.translate(english, inputs, options);
        response = responses.get(0);
        return response.getTranslatedText().trim();
      } finally {
        response?.delete();
        responses?.delete();
        options.delete();
        inputs.delete();
      }
    } catch (error) {
      // A WASM trap poisons the entire runtime. A retry must start clean.
      runtime = undefined;
      models.clear();
      throw error;
    }
  }

  return { translate };
})();
