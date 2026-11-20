const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const APP = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

function makeApp({ hash = '#home', hostname = 'example.com' } = {}) {
  const store = new Map();
  const html = { value: '' };
  const els = {
    'speech-text': { value: '' },
    'speech-context': { value: 'At home' },
  };
  const handlers = { click: [], change: [], input: [], submit: [], hashchange: [], windowHash: [] };
  const spoken = [];
  const sandbox = {
    console, setTimeout, clearTimeout, Date, Math, JSON, Set, Map, Array, Object,
    String, Number, Boolean, RegExp, Error, Promise, parseInt, parseFloat, isNaN,
    AbortController: class { constructor() { this.signal = {}; } abort() {} },
    FormData: class { constructor(form) { this.values = form.__values || {}; } get(k) { return this.values[k] || ''; } },
    fetch: async () => { throw new Error('offline static demo'); },
    location: { hash, href: 'https://demo.example.com/', protocol: 'https:', hostname },
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    document: {
      title: '',
      getElementById(id) {
        if (id === 'app') return { set innerHTML(v) { html.value = v; }, get innerHTML() { return html.value; } };
        return els[id] || null;
      },
      addEventListener(type, fn) { if (handlers[type]) handlers[type].push(fn); },
      createElement() { return { innerHTML: '', get textContent() { return this.innerHTML.replace(/<[^>]*>/g, ''); } }; },
    },
    confirm: () => true,
  };
  sandbox.window = sandbox;
  sandbox.speechSynthesis = { cancel() {}, speak(u) { spoken.push(u.text); } };
  sandbox.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  sandbox.window.scrollTo = () => {};
  sandbox.window.addEventListener = (type, fn) => { if (type === 'hashchange') handlers.windowHash.push(fn); };
  vm.runInNewContext(APP, sandbox);

  const api = {
    get html() { return html.value; },
    spoken,
    els,
    click(action, extra = {}) {
      const dataset = { action, ...extra };
      const target = { closest(sel) { return sel === 'button[data-action]' ? { dataset } : null; } };
      handlers.click.forEach(fn => fn({ target, preventDefault() {} }));
    },
    goto(route) {
      sandbox.location.hash = '#' + route;
      handlers.windowHash.forEach(fn => fn());
    },
    change(target) { handlers.change.forEach(fn => fn({ target })); },
    submit(values) {
      const target = { id: 'new-example-form', __values: values };
      handlers.submit.forEach(fn => fn({ target, preventDefault() {} }));
    },
  };
  return api;
}

const tick = () => new Promise(resolve => setTimeout(resolve, 0));

test('homepage renders hero, four modules and demo disclosures', () => {
  const app = makeApp();
  assert.match(app.html, /Every voice deserves to be heard/);
  assert.equal((app.html.match(/module-card/g) || []).length, 4);
  assert.match(app.html, /Educational prototype/);
  assert.match(app.html, /Project \/docs/);
});

test('navigation reaches every main screen', () => {
  const app = makeApp();
  for (const [route, marker] of [
    ['understand', 'Understand Me'], ['play', 'Play Together'],
    ['story', 'Tell a Story'], ['adventures', 'Everyday Adventures'],
    ['caregiver', 'Caregiver Space'], ['home', 'Choose your little adventure'],
  ]) {
    app.goto(route);
    assert.match(app.html, new RegExp(marker));
  }
});

test('Understand Me retrieves plausible candidates and speaks only after confirmation', async () => {
  const app = makeApp({ hash: '#understand' });
  app.els['speech-text'].value = 'i wan wawa';
  app.click('interpret');
  await tick();
  assert.match(app.html, /I want water/);
  assert.match(app.html, /Retrieval-only demo mode/);
  const before = app.spoken.length;
  app.click('confirm', { id: 'v2' });
  assert.equal(app.spoken.length, before + 1);
  assert.equal(app.spoken.at(-1), 'I want water');
  assert.match(app.html, /It&#39;s your message|It's your message/);
});

test('Understand Me abstains when no reliable candidate exists', async () => {
  const app = makeApp({ hash: '#understand' });
  app.els['speech-text'].value = 'zzzzqqqq nonsense';
  app.click('interpret');
  await tick();
  assert.match(app.html, /Not enough evidence to suggest a meaning/);
  const before = app.spoken.length;
  app.click('abstain');
  assert.equal(app.spoken.length, before);
});

test('caregiver approves a child-confirmed example and manages vocabulary', async () => {
  const app = makeApp({ hash: '#understand' });
  app.els['speech-text'].value = 'i wan wawa please';
  app.click('interpret');
  await tick();
  assert.match(app.html, /I want water/);
  app.click('confirm', { id: 'v2' });
  app.goto('caregiver');
  assert.match(app.html, /Awaiting review/);
  assert.match(app.html, /i wan wawa please/);
  const approve = app.html.match(/data-action="approve" data-id="(p\d+)"/);
  assert.ok(approve, 'pending approval button present');
  app.click('approve', { id: approve[1] });
  assert.match(app.html, /now available for retrieval/);
  assert.match(app.html, /0 pending/);
  assert.match(app.html, /Heard “i wan wawa please”/);
  const remove = app.html.match(/data-action="remove-approved" data-id="(v\d+)"/);
  assert.ok(remove, 'vocabulary management control present');
  app.click('remove-approved', { id: remove[1] });
  assert.match(app.html, /Removed from the fictional approved vocabulary/);
});

test('caregiver can add a verified fictional example and retrieve it', async () => {
  const app = makeApp({ hash: '#caregiver' });
  app.submit({ heard: 'i wan cookie', meaning: 'I would like a cookie', context: 'snack time', category: 'Needs' });
  assert.match(app.html, /I would like a cookie/);
  app.goto('understand');
  app.els['speech-text'].value = 'i wan cookie';
  app.click('interpret');
  await tick();
  assert.match(app.html, /I would like a cookie/);
});

test('Tell a Story builds a coherent story with read-aloud', () => {
  const app = makeApp({ hash: '#story' });
  app.click('story-character', { emoji: '🐰', name: 'Rabbit' });
  app.click('story-place', { emoji: '📚', name: 'the library' });
  assert.match(app.html, /rabbit/);
  assert.match(app.html, /the library/);
  app.click('story-next', { choice: '🌻|They found a beautiful flower' });
  app.click('story-next', { choice: '🎁|They shared a surprise' });
  app.click('story-next', { choice: '🏡|They went home together' });
  assert.match(app.html, /The end!/);
  assert.match(app.html, /Read aloud/);
  app.click('story-speak');
  assert.ok(app.spoken.length > 0);
  assert.match(app.spoken.at(-1), /happy day/);
});

test('Everyday Adventures completes a guided routine', () => {
  const app = makeApp({ hash: '#adventures' });
  for (let i = 0; i < 4; i++) {
    app.change({ id: '', checked: true, matches: sel => sel === 'input[data-action="step"]', dataset: { action: 'step', index: String(i) } });
  }
  assert.match(app.html, /All done!/);
  assert.match(app.html, /4 of 4 completed/);
});

test('Play Together advances rounds and practises phrases', () => {
  const app = makeApp({ hash: '#play' });
  const before = app.spoken.length;
  app.click('play-choice', { speech: 'Let’s play together' });
  assert.equal(app.spoken.at(-1), 'Let’s play together');
  assert.match(app.html, /Round 2 of 3/);
  app.click('play-choice', { speech: 'Can we sing?' });
  assert.match(app.html, /Round 3 of 3/);
  assert.ok(app.spoken.length >= before + 2);
});

test('docs page contains required CloudCamp disclosure sections', () => {
  const docs = fs.readFileSync(path.join(ROOT, 'docs.html'), 'utf8');
  for (const needle of ['The problem', 'four learning modules', 'Architecture', 'Retrieval and AI model',
    'Data flow', 'Working vs proposed', 'Responsible AI and child safety', 'Demo instructions',
    'Verified tests and limitations', 'tayma-06/littlevoice-cloudcamp']) {
    assert.ok(docs.includes(needle), `docs includes ${needle}`);
  }
});

test('responsive styles include mobile navigation, reduced motion and large tap targets', () => {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  assert.match(css, /@media\(max-width:720px\)/);
  assert.match(css, /mobile-nav/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /min-height:4[46]px/);
});

test('local AI adapter restricts model output to approved candidate IDs', () => {
  const src = fs.readFileSync(path.join(ROOT, 'server.py'), 'utf8');
  assert.match(src, /qwen2\.5:3b/);
  assert.match(src, /x in allowed/);
  assert.match(src, /"format": "json"/);
  assert.match(src, /no_verified_candidates/);
  assert.match(src, /"mode": "model_backed"/);
});

test('static deployment config publishes PUBLIC_SITE with relative assets', () => {
  const toml = fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8');
  assert.match(toml, /publish\s*=\s*"PUBLIC_SITE"/);
  assert.match(toml, /command\s*=\s*""?/);
  const publicDir = path.join(ROOT, 'PUBLIC_SITE');
  for (const file of ['index.html', 'app.js', 'styles.css', 'docs.html', 'assets/favicon.svg', '_redirects']) {
    assert.ok(fs.existsSync(path.join(publicDir, file)), `${file} present in PUBLIC_SITE`);
  }
  for (const file of ['index.html', 'docs.html']) {
    const source = fs.readFileSync(path.join(publicDir, file), 'utf8');
    for (const asset of source.match(/(?:href|src)="([^"#?][^"]*)"/g) || []) {
      const ref = asset.split('"')[1];
      if (/^https?:|^data:/.test(ref)) continue;
      assert.ok(fs.existsSync(path.join(publicDir, ref)), `${file} references existing ${ref}`);
    }
  }
  assert.match(fs.readFileSync(path.join(publicDir, '_redirects'), 'utf8'), /\/docs\s+\/docs\.html\s+200/);
});
