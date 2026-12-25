const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const APP = fs.readFileSync(path.join(ROOT, "PUBLIC_SITE", "app.js"), "utf8");

function makeApp({ hash = "#/home", hostname = "example.com" } = {}) {
  const store = new Map();
  const html = { value: "" };
  const onboarding = { value: "" };
  const toastNode = {
    textContent: "",
    classList: { add() {}, remove() {} },
  };
  const handlers = { click: [], input: [], submit: [], hashchange: [] };
  const spoken = [];
  const sandbox = {
    console, setTimeout, clearTimeout, Date, Math, JSON, Set, Map, Array, Object,
    String, Number, Boolean, RegExp, Error, Promise, Blob: class {}, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    AbortController: class { constructor() { this.signal = {}; } abort() {} },
    FormData: class { constructor(form) { this.values = form.__values || {}; } get(k) { return this.values[k] || ""; } },
    fetch: async () => { throw new Error("offline static demo"); },
    location: { hash, href: "https://demo.example.com/", protocol: "https:", hostname },
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    navigator: { clipboard: { writeText: async () => {} } },
    confirm: () => true,
    document: {
      documentElement: { lang: "en" },
      title: "",
      getElementById(id) {
        if (id === "app") return { set innerHTML(v) { html.value = v; }, get innerHTML() { return html.value; } };
        if (id === "toast") return toastNode;
        if (id === "onboarding-root") return { set innerHTML(v) { onboarding.value = v; }, get innerHTML() { return onboarding.value; } };
        if (id === "draft") return { value: store.get("draft") || "" };
        return null;
      },
      addEventListener(type, fn) { if (handlers[type]) handlers[type].push(fn); },
    },
    scrollTo() {},
    addEventListener(type, fn) { if (type === "hashchange") handlers.hashchange.push(fn); },
  };
  sandbox.window = sandbox;
  sandbox.speechSynthesis = { cancel() {}, speak(u) { spoken.push(u.text); } };
  sandbox.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  vm.runInNewContext(APP, sandbox);

  return {
    get html() { return html.value; },
    get onboarding() { return onboarding.value; },
    spoken,
    click(action, extra = {}) {
      const dataset = { action, ...extra };
      const target = { closest(sel) { return sel === "[data-action]" ? { dataset } : null; } };
      handlers.click.forEach(fn => fn({ target, preventDefault() {} }));
    },
    type(value) {
      const target = { id: "draft", value };
      store.set("draft", value);
      handlers.input.forEach(fn => fn({ target }));
    },
    goto(route) {
      sandbox.location.hash = "#/" + route;
      handlers.hashchange.forEach(fn => fn());
    },
    submit(values, form) {
      const target = { dataset: { form }, __values: values, closest(sel) { return sel === "[data-form]" ? this : null; } };
      handlers.submit.forEach(fn => fn({ target, preventDefault() {} }));
    },
  };
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

test("homepage renders the dark redesign, five modules, and demo disclosure", () => {
  const app = makeApp();
  assert.match(app.html, /Every feeling/);
  assert.match(app.html, /deserves a voice/);
  assert.equal((app.html.match(/feature-card"/g) || []).length, 5);
  assert.match(app.html, /Public prototype/);
  assert.match(app.html, /\/docs/);
  assert.match(app.html, /bottom-nav/);
  assert.doesNotMatch(app.html, /Mina/);
  assert.doesNotMatch(app.html, /[\u{1F300}-\u{1FAFF}]/u);
});

test("onboarding can be skipped and navigation reaches every screen", () => {
  const app = makeApp();
  assert.match(app.onboarding, /onboarding/);
  app.click("skip");
  assert.equal(app.onboarding, "");
  for (const route of ["understand", "play", "story", "adventures", "caregiver", "home"]) {
    app.goto(route);
    assert.ok(app.html.length > 500, route + " rendered");
  }
  app.goto("understand");
  assert.match(app.html, /Understand Me/);
  app.goto("caregiver");
  assert.match(app.html, /Caregiver Space/);
});

test("Understand Me retrieves approved examples and speaks only after confirmation", async () => {
  const app = makeApp({ hash: "#/understand" });
  app.type("thirsty water");
  app.click("find");
  await wait(700);
  assert.match(app.html, /I want some water, please/);
  assert.match(app.html, /Approved examples on this device/);
  const before = app.spoken.length;
  app.click("confirm", { index: "0" });
  assert.equal(app.spoken.length, before);
  assert.match(app.html, /Nice! You said:/);
  app.click("speak", { text: "I want some water, please." });
  assert.equal(app.spoken.at(-1), "I want some water, please.");
});

test("Understand Me abstains instead of guessing", async () => {
  const app = makeApp({ hash: "#/understand" });
  app.type("zzzzqqqq nonsense");
  app.click("find");
  await wait(700);
  assert.match(app.html, /I don’t know yet/);
  const before = app.spoken.length;
  app.click("reset");
  assert.equal(app.spoken.length, before);
});

test("caregiver reviews pending items, edits vocabulary, and exports controls", async () => {
  const app = makeApp({ hash: "#/understand" });
  app.type("unknown practice phrase");
  app.click("find");
  await wait(700);
  app.goto("caregiver");
  assert.match(app.html, /unknown practice phrase/);
  const approve = app.html.match(/data-action="edit-approval" data-id="([^"]+)"/);
  assert.ok(approve, "approval control present");
  app.click("edit-approval", { id: approve[1], value: "I need a little help" });
  app.submit({ id: approve[1], output: "I need a little help" }, "approve");
  assert.match(app.html, /I need a little help/);
  const remove = app.html.match(/data-action="delete-word" data-id="([^"]+)"/);
  assert.ok(remove, "vocabulary management control present");
  app.click("delete-word", { id: remove[1] });
  assert.match(app.html, /Approved vocabulary/);
  assert.match(app.html, /Export JSON/);
  assert.match(app.html, /Fictional demo data only/);
});

test("language switch translates core navigation and communication words", () => {
  const app = makeApp();
  app.click("lang");
  assert.match(app.html, /হোম/);
  assert.match(app.html, /আমি বুঝতে চাই/);
  app.goto("understand");
  assert.match(app.html, /পানি/);
  assert.match(app.html, /সাহায্য/);
});

test("Tell a Story builds a coherent story with read-aloud", () => {
  const app = makeApp({ hash: "#/story" });
  app.click("pick-char", { id: "community" });
  app.click("pick-place", { id: "space" });
  app.click("pick-mood", { id: "brave" });
  app.click("make-story");
  assert.match(app.html, /Community/);
  assert.match(app.html, /Quiet room/);
  assert.match(app.html, /Your story/);
  app.click("story-read");
  assert.ok(app.spoken.length > 0);
  app.click("story-save");
  assert.match(app.html, /Saved stories/);
});

test("Everyday Adventures completes a five-step routine", () => {
  const app = makeApp({ hash: "#/adventures" });
  app.click("open-adv", { id: "morning" });
  for (let i = 0; i < 5; i++) {
    app.click("adv-choice", { index: "0" });
    app.click("adv-next");
  }
  assert.match(app.html, /Routine complete!/);
  assert.match(app.html, /Morning routine/);
});

test("Play Together advances rounds and gives feedback", () => {
  const app = makeApp({ hash: "#/play" });
  app.click("answer", { index: "0" });
  assert.match(app.html, /That’s right!/);
  assert.match(app.html, /Round 1 \/ 5/);
  app.click("next-round");
  app.click("answer", { index: "0" });
  app.click("next-round");
  assert.match(app.html, /Round 3 \/ 5/);
  assert.match(app.html, /Choose a game/);
});

test("docs page contains required CloudCamp disclosure sections", () => {
  const docs = fs.readFileSync(path.join(ROOT, "PUBLIC_SITE", "docs.html"), "utf8");
  for (const needle of ["The problem", "four learning modules", "Architecture", "Retrieval and AI model",
    "Data flow", "Working vs proposed", "Responsible AI and child safety", "Demo instructions",
    "Verified tests and limitations", "tayma-06/littlevoice-cloudcamp"]) {
    assert.ok(docs.includes(needle), "docs includes " + needle);
  }
  assert.match(docs, /[Cc]hoose a topic/);
  assert.doesNotMatch(docs, /Mina|Rocket the cat|Rocket|Bubbles the fish|Pip the bird|inline SVG art|illustrated story|fictional animal/);
});

test("responsive styles include dark tokens, mobile navigation, reduced motion, and large tap targets", () => {
  const css = fs.readFileSync(path.join(ROOT, "PUBLIC_SITE", "styles.css"), "utf8");
  assert.match(css, /--midnight:\s*#060607/);
  assert.match(css, /@media \(min-width: 900px\)/);
  assert.match(css, /bottom-nav/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /min-height: 48px/);
});

test("local AI adapter restricts model output to approved candidate IDs", () => {
  const src = fs.readFileSync(path.join(ROOT, "server.py"), "utf8");
  assert.match(src, /qwen2\.5:3b/);
  assert.match(src, /x in allowed/);
  assert.match(src, /"format": "json"/);
  assert.match(src, /no_verified_candidates/);
  assert.match(src, /"mode": "model_backed"/);
});

test("deployment configs publish the React app on Netlify and the static demo on Pages", () => {
  const toml = fs.readFileSync(path.join(ROOT, "netlify.toml"), "utf8");
  assert.match(toml, /base\s*=\s*"littlevoice-app"/);
  assert.match(toml, /publish\s*=\s*"dist"/);
  assert.match(toml, /command\s*=\s*"npm ci && npm run build"/);
  assert.match(toml, /NODE_VERSION\s*=\s*"24"/);
  const workflow = fs.readFileSync(path.join(ROOT, ".github/workflows/deploy-pages.yml"), "utf8");
  assert.match(workflow, /PUBLIC_SITE/);
  const publicDir = path.join(ROOT, "PUBLIC_SITE");
  for (const file of ["index.html", "app.js", "styles.css", "docs.html", "assets/favicon.svg", "_redirects"]) {
    assert.ok(fs.existsSync(path.join(publicDir, file)), file + " present in PUBLIC_SITE");
  }
  for (const file of ["index.html", "docs.html"]) {
    const source = fs.readFileSync(path.join(publicDir, file), "utf8");
    for (const asset of source.match(/(?:href|src)="([^"#?][^"]*)"/g) || []) {
      const ref = asset.split('"')[1];
      if (/^https?:|^data:/.test(ref)) continue;
      assert.ok(fs.existsSync(path.join(publicDir, ref)), file + " references existing " + ref);
    }
  }
  assert.match(fs.readFileSync(path.join(publicDir, "_redirects"), "utf8"), /\/docs\s+\/docs\.html\s+200/);
});

test("root entry routes to the only maintained static bundle", () => {
  assert.match(fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), /PUBLIC_SITE\/index\.html/);
  for (const file of ["app.js", "styles.css", "docs.html"]) assert.equal(fs.existsSync(path.join(ROOT, file)), false);
});
