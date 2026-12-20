const Lexicon = (() => {
  // Function words, irregular forms and false friends need a dictionary sense
  // even when a translation model would omit them in isolation.
  const de = {
    der: '定冠词，常用于阳性名词前', die: '定冠词，常用于阴性或复数名词前',
    das: '中性定冠词；这、那', den: '定冠词，常见于阳性第四格或复数第三格',
    dem: '阳性或中性第三格定冠词', des: '阳性或中性第二格定冠词',
    ein: '一个；一', eine: '一个；一', einen: '一个（阳性第四格）', einem: '一个（第三格）',
    einer: '一个；某人', ich: '我', du: '你', er: '他', sie: '她；他们、她们；您（Sie）',
    es: '它；这', wir: '我们', ihr: '你们；她的', mich: '我（第四格）', dich: '你（第四格）',
    mir: '我（第三格）', dir: '你（第三格）', mein: '我的', dein: '你的', sein: '是；存在；他的',
    ist: '是（sein 的第三人称单数）', war: '曾是；当时在', bin: '是（与 ich 连用）',
    bist: '是（与 du 连用）', sind: '是；处于', haben: '有；拥有', hat: '有（haben 的变位）',
    und: '和；并且', oder: '或者；还是', aber: '但是；然而', auch: '也；同样', noch: '还；仍然',
    nicht: '不；没有', kein: '没有；不是', sehr: '很；非常', mit: '和；用；带着', zu: '向；到；太',
    von: '从；由；……的', für: '为；给；为了', auf: '在……上面；向', aus: '从……出来；来自',
    wie: '怎样；像……一样', was: '什么', wo: '哪里', wer: '谁', warum: '为什么', wenn: '如果；当……时',
    weil: '因为', dass: '引导从句，表示“……这件事”', ja: '是的；对', nein: '不；不是',
    hallo: '你好；喂', danke: '谢谢', dankeschön: '非常感谢', bitte: '请；不客气', tschüss: '再见',
    guten: '好的（gut 的变格形式）', gut: '好；良好', morgen: '早晨（der Morgen）；明天（morgen）',
    heute: '今天', tag: '天；白天', nacht: '夜晚', abend: '傍晚；晚上', zeit: '时间；时期',
    mensch: '人；人类', welt: '世界；世间', haus: '房子；住宅', zuhause: '家；在家',
    freund: '朋友；男朋友', freundschaft: '友谊；友情', liebe: '爱；爱情；亲爱的',
    lieben: '爱；热爱', schön: '美丽的；美好的；令人愉快的', wunderschön: '非常美丽的；美妙的',
    glücklich: '幸福的；快乐的；幸运的', glück: '幸福；好运', buch: '书；书籍', bücher: '书籍（Buch 的复数）',
    lesen: '读；阅读', liest: '读；阅读（lesen 的变位）', lernen: '学习；学会', wissen: '知道；知识',
    bibliothek: '图书馆；藏书', wörterbuch: '词典；字典', sprache: '语言；言语', deutsch: '德语；德国的',
    geschichte: '故事；历史', seite: '页；侧面；一方', wort: '词；话语', wörter: '单词（Wort 的复数）',
    neugier: '好奇心；求知欲', neugierig: '好奇的；求知的', erkenntnis: '认识；领悟；见解',
    verantwortung: '责任；职责', arbeiten: '工作；劳动', arbeit: '工作；劳动；作品', leben: '生活；生命；活着',
    freiheit: '自由；自主', zukunft: '未来；前途', abenteuer: '冒险；奇遇', reise: '旅行；旅程',
    stadt: '城市；城镇', straße: '街道；公路', zug: '火车；牵引；一步棋', bahnhof: '火车站',
    wasser: '水；水域', apfel: '苹果', brot: '面包', essen: '吃；食物；饭菜', sonne: '太阳；阳光',
    schmetterling: '蝴蝶', wald: '森林；树林', hund: '狗；犬', katze: '猫', vogel: '鸟',
    geld: '钱；金钱', gift: '毒药；毒物', rat: '建议；忠告；委员会', kind: '孩子；儿童',
    see: '湖（der See）；海（die See）', chef: '老板；上司', bald: '不久；很快',
    sehnsucht: '渴望；思念', fernweh: '对远方的向往；出游的渴望', heimat: '家乡；故乡',
    gemütlichkeit: '舒适惬意；温馨自在的氛围', schadenfreude: '幸灾乐祸', weltschmerz: '悲观厌世的情绪',
    wanderlust: '漫游的兴致；旅行的渴望', wanderung: '徒步旅行；迁徙', wanderer: '徒步旅行者；漫游者',
    zusammen: '一起；共同', zusammenhang: '联系；上下文', verständnis: '理解；体谅', überraschung: '惊喜；意外',
    gleich: '相同的；马上；同样地', deutschland: '德国', tal: '山谷；谷地', berg: '山；山峰',
    pfad: '小径；路径', bach: '溪流；小河', dorf: '村庄；村落', seilbahn: '缆车；索道',
    sonnenaufgang: '日出', wasserfall: '瀑布', notizbuch: '笔记本', regal: '架子；搁板',
    gehen: '去；走；进行', geht: '去；走；进展（gehen 的变位）', machen: '做；制作；使得',
    finden: '找到；发现；认为', sehen: '看见；观看；理解',
    schönheit: '美；美丽', traum: '梦；梦想', himmel: '天空；天堂', stark: '强壮的；强烈的',
    wirklich: '真的；实际的', natur: '自然；天性', stunde: '小时；课时', wetter: '天气',
    herzlich: '衷心的；热情的', willkommen: '欢迎；受欢迎的', wollen: '想要；打算'
  };
  const en = {
    hello: ['interj. 你好；喂', 'həˈləʊ'], book: ['n. 书；书籍；账簿\nv. 预订；预约', 'bʊk'],
    gift: ['n. 礼物；天赋\nv. 赠送', 'ɡɪft'], cat: ['n. 猫；猫科动物', 'kæt'],
    dog: ['n. 狗；犬\nv. 纠缠；跟踪', 'dɒɡ'], world: ['n. 世界；地球；领域', 'wɜːld'],
    language: ['n. 语言；表达方式；措辞', 'ˈlæŋɡwɪdʒ'], curiosity: ['n. 好奇心；求知欲；奇特的事物', 'ˌkjʊəriˈɒsəti'],
    beautiful: ['adj. 美丽的；美好的；出色的', 'ˈbjuːtɪfəl'], serendipity: ['n. 不期而遇的美好；偶然的幸运发现', 'ˌserənˈdɪpəti'],
    resilience: ['n. 适应力；韧性；恢复能力', 'rɪˈzɪliəns'], wanderlust: ['n. 旅行的渴望；漫游癖', 'ˈwɒndəlʌst'],
    translation: ['n. 翻译；译文；转化', 'trænzˈleɪʃən'], reading: ['n. 阅读；读物；读数\nv. 读（read 的现在分词）', 'ˈriːdɪŋ'],
    a: ['art. 一个；某一（不定冠词）', 'ə'], an: ['art. 一个；某一（用于元音音素前）', 'ən'],
    the: ['art. 这；那（定冠词，表示特指）', 'ðə'], books: ['n. 书籍（book 的复数）', 'bʊks'],
    apple: ['n. 苹果；苹果树', 'ˈæpəl'], library: ['n. 图书馆；藏书；程序库', 'ˈlaɪbrəri'],
    valley: ['n. 山谷；溪谷；低谷', 'ˈvæli'], butterfly: ['n. 蝴蝶；蝶泳', 'ˈbʌtəflaɪ'],
    path: ['n. 小径；路线；路径', 'pɑːθ'], sunrise: ['n. 日出；黎明', 'ˈsʌnraɪz'],
    stream: ['n. 小溪；一连串；数据流\nv. 流动；在线播放', 'striːm']
  };

  // Short greetings and idioms are especially prone to literal machine translations.
  const phrases = {
    de: {
      'guten tag': '您好！', 'guten morgen': '早上好！', 'guten abend': '晚上好！',
      'gute nacht': '晚安！', 'hallo welt': '你好，世界！', 'auf wiedersehen': '再见！',
      'bis bald': '回头见！', 'bis morgen': '明天见！', 'bis später': '待会儿见！',
      'vielen dank': '非常感谢！', 'danke schön': '非常感谢！', 'bitte schön': '请；不客气',
      'nichts zu danken': '不用谢。', 'gern geschehen': '不客气。', 'kein problem': '没问题。',
      'wie spät ist es': '现在几点了？', 'wie geht es ihnen': '您好吗？', 'wie geht es dir': '你好吗？',
      'wie geht’s': '你好吗？', 'wie geht es': '最近怎么样？', 'es tut mir leid': '对不起。',
      'es gibt': '有；存在', 'zum beispiel': '例如', 'auf jeden fall': '无论如何；一定',
      'ab und zu': '偶尔；时不时', 'schritt für schritt': '一步一步地；循序渐进',
      'guten appetit': '祝您用餐愉快！', 'herzlich willkommen': '热烈欢迎！', 'viel spaß': '玩得开心！'
    },
    en: {
      'hello world': '你好，世界！', 'good morning': '早上好！', 'good evening': '晚上好！',
      'good afternoon': '下午好！', 'good night': '晚安！', 'thank you': '谢谢你！',
      'you’re welcome': '不客气。', 'see you later': '回头见！', 'nice to meet you': '很高兴认识你。',
      'look up': '查阅；抬头看；好转', 'look forward to': '期待；盼望', 'give up': '放弃；戒掉',
      'take off': '起飞；脱下；迅速走红', 'turn out': '结果是；证明是', 'figure out': '弄明白；想出',
      'carry out': '执行；完成', 'come across': '偶然遇见；给人以……的印象', 'at least': '至少',
      'by the way': '顺便说一句', 'in spite of': '尽管', 'as well as': '以及；也',
      'in other words': '换句话说', 'for example': '例如', 'a piece of cake': '小菜一碟；一块蛋糕'
    }
  };
  function phrase(text, source) {
    const key = text.toLowerCase().replace(/,/g, '').replace(/'/g, '’').replace(/[!?.]+$/, '').trim();
    return Object.hasOwn(phrases[source], key) ? phrases[source][key] : '';
  }
  const markers = {
    de: new Set('der das den dem des ein eine einer einen einem eines und oder ich du er sie wir ihr unser sein ist sind bist bin mit über für durch von zu zum zur im aus auf am es nicht kein auch noch heute aber dass weil als wie geht guten morgen hallo danke bitte schön sich sehr jetzt immer hier dort mein mich dir man hat haben wird werden kann nach bei viel wenn welche'.split(' ')),
    en: new Set('the a an of and or you he she it we they my this that is be are was were do does for to with from at not no where when who what how why will as but his her them their your can have has would could there here today every very good hello thank thanks morning more about into than books read new'.split(' '))
  };

  async function readIndex(source) {
    const res = await fetch(chrome.runtime.getURL('data/' + source + '.json.gz'));
    const json = res.body.pipeThrough(new DecompressionStream('gzip'));
    return new Response(json).json();
  }

  let indexes;
  async function dictionaries() {
    if (!indexes) {
      indexes = Promise.all([readIndex('en'), readIndex('de')]).then(([english, german]) => ({
        en: Object.assign(english, en), de: Object.assign(german, de)
      })).catch(error => {
        indexes = undefined;
        throw error;
      });
    }
    return indexes;
  }

  function detect(words, hint, dict) {
    const score = { en: 0, de: 0 };
    for (const token of words.slice(0, 60)) {
      const word = token.toLowerCase();
      if (/[äöüß]/.test(word)) score.de += 5;
      for (const lang of ['de', 'en']) {
        if (markers[lang].has(word)) score[lang] += 3;
      }
      const isEnglish = Object.hasOwn(dict.en, word);
      const isGerman = Object.hasOwn(dict.de, word);
      if (isGerman !== isEnglish) score[isGerman ? 'de' : 'en'] += 2;
      if (!isEnglish && /(?:ung|keit|heit|chen|schaft|lich|ieren|isch|ungen|igkeit|isieren|schule|buch|straße|haus|platz)$/.test(word)) score.de++;
      if (word.length > 2 && Object.hasOwn(de, word) && !isEnglish) score.de++;
    }
    if (words.length === 1) {
      const word = words[0].toLowerCase();
      if (Object.hasOwn(dict.en, word) && Object.hasOwn(dict.de, word)) {
        if (hint === 'de' || hint === 'en') return hint;
        if (['welt', 'zeit', 'tal', 'essen', 'hallo', 'deutschland', 'der', 'das'].includes(word)) return 'de';
      }
    }
    if (score.de === score.en) return hint === 'de' ? 'de' : 'en';
    return score.de > score.en ? 'de' : 'en';
  }

  async function lookup(text, requested, hint) {
    const words = text.match(/[a-zäöüß]+(?:['’\-][a-zäöüß]+)*/giu) || [];
    const dict = await dictionaries();
    const source = requested === 'auto'
      ? (['en', 'de'].find(lang => phrase(text, lang)) || detect(words, hint, dict))
      : requested;
    const idiom = phrase(text, source);
    if (idiom) return { source, translation: idiom };
    const word = text.toLowerCase().replaceAll('’', "'").replace(/^[“„"'(]+|[”"').,;:!?]+$/g, '');
    const result = { source };
    if (words.length !== 1 || !Object.hasOwn(dict[source], word)) return result;
    const match = dict[source][word];
    if (source === 'en') {
      const lemma = typeof match === 'string' ? match : word;
      const [translation, phonetic] = dict.en[lemma];
      return { source, translation, phonetic, lemma: lemma !== word ? lemma : '' };
    }
    if (Object.hasOwn(de, word)) return { source, translation: match };
    // Reverse dictionary entries can be narrower than the real sense of a
    // German word. Ask the translation model first, keeping a local fallback.
    return { source, fallback: match };
  }
  return { lookup, phrase };
})();
