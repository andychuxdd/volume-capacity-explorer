"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const root = path.join(__dirname, "..");
const context = { console: console, globalThis: null };
context.globalThis = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, "js/logic.js"), "utf8"), context);
vm.runInContext(fs.readFileSync(path.join(root, "js/content.js"), "utf8"), context);
const CapVol = context.CapVol;
const Content = context.Content;

function testMazes() {
  assert.strictEqual(Content.level1.stages.length, 5, "level 1 should have five rooms");
  const totalQuestions = Content.level1.stages.reduce(function (sum, stage) {
    return sum + stage.questions.length;
  }, 0);
  assert.strictEqual(Content.level1.maxStars, totalQuestions * 3, "stars are 3 per question");
  const mixed = Content.level1.stages[4];
  const mixedText = JSON.stringify(mixed);
  ["cm³", "mL", "L", "m³"].forEach(function (unit) {
    assert.ok(mixedText.indexOf(unit) !== -1, "mixed room missing " + unit);
  });
  assert.ok(mixed.title.indexOf("混合") !== -1);
  const signatures = [];
  const mirrors = [];
  Content.level1.stages.forEach(function (stage, index) {
    const maze = CapVol.buildMaze(stage.questions.length, index);
    assert.strictEqual(maze.gates.length, stage.questions.length, "stage " + index + " gate count");
    assert.strictEqual(CapVol.canReachExit(maze, []), false, "stage " + index + " exit open too early");
    const ids = stage.questions.map(function (_, i) { return i; });
    assert.strictEqual(CapVol.canReachExit(maze, ids), true, "stage " + index + " not solvable");
    ids.forEach(function (id) {
      const partial = ids.filter(function (n) { return n < id; });
      assert.strictEqual(CapVol.canReachExit(maze, partial), false, "stage " + index + " skipped gate " + id);
    });
    const joined = maze.grid.join("");
    stage.questions.forEach(function (_, i) {
      assert.ok(joined.indexOf(String(i)) !== -1, "missing gate " + i);
    });
    const xs = maze.gates.map(function (gate) { return gate.x; });
    const ys = maze.gates.map(function (gate) { return gate.y; });
    const minX = Math.min.apply(null, xs);
    const maxX = Math.max.apply(null, xs);
    const minY = Math.min.apply(null, ys);
    const maxY = Math.max.apply(null, ys);
    assert.ok(maxX - minX >= 3, "stage " + index + " doors share one column");
    assert.ok(maxY - minY >= 3, "stage " + index + " doors share one row");
    assert.ok(!(maxX <= 3 || minX >= 7), "stage " + index + " doors sit on one side");
    const sig = maze.gates.map(function (gate) { return gate.x + "," + gate.y; }).sort().join("|");
    signatures.push(sig);
    mirrors.push(maze.gates.map(function (gate) { return (maze.cols - 1 - gate.x) + "," + gate.y; }).sort().join("|"));
  });
  signatures.forEach(function (sig, index) {
    signatures.forEach(function (other, otherIndex) {
      if (index >= otherIndex) return;
      assert.notStrictEqual(sig, other, "rooms " + index + " and " + otherIndex + " share door positions");
      assert.notStrictEqual(sig, mirrors[otherIndex], "room " + index + " mirrors room " + otherIndex);
    });
  });
  const level1 = fs.readFileSync(path.join(root, "js/level1.js"), "utf8");
  assert.strictEqual(level1.indexOf("四種轉換都練習過了"), -1);
  assert.ok(level1.indexOf("五間實驗房都完成了") !== -1);
  assert.ok(level1.indexOf("var DOOR_W = 64") !== -1, "doors should be one tile wide");
  assert.ok(level1.indexOf("var DOOR_H = 80") !== -1, "doors should stand within two tiles");
  assert.ok(level1.indexOf("POSE_MS = 1500") !== -1, "result sheet should wait for the longer effects");
  const shapes = [];
  const shapeMirrors = [];
  Content.level1.stages.forEach(function (stage, index) {
    const maze = CapVol.buildMaze(stage.questions.length, index);
    const shape = maze.grid.map(function (row) {
      return row.replace(/[SXo0-9]/g, ".");
    }).join("");
    shapes.push(shape);
    shapeMirrors.push(maze.grid.map(function (row) {
      return row.replace(/[SXo0-9]/g, ".").split("").reverse().join("");
    }).join(""));
  });
  shapes.forEach(function (shape, index) {
    shapes.forEach(function (other, otherIndex) {
      if (index >= otherIndex) return;
      assert.notStrictEqual(shape, other, "rooms " + index + " and " + otherIndex + " share a maze");
      assert.notStrictEqual(shape, shapeMirrors[otherIndex], "room " + index + " mirrors room " + otherIndex);
    });
  });
  const answerAt = level1.indexOf("function handleAnswer");
  const blowAt = level1.indexOf("Battle.hitBoss()", answerAt);
  const closeAt = level1.indexOf("afterPopupClosed", answerAt);
  assert.ok(closeAt !== -1 && closeAt < blowAt, "battle starts before the sheet closes");
}

function testPour() {
  assert.strictEqual(Content.level2.questions.length, 10);
  Content.level2.questions.forEach(function (q, index) {
    assert.notStrictEqual(q.answer, q.trap, "trap equals answer " + index);
    assert.notStrictEqual(q.answer, q.start, "answer equals start " + index);
    assert.ok(q.answer >= q.min && q.answer <= q.max, "answer off scale " + index);
    assert.ok(q.trap >= q.min && q.trap <= q.max, "trap off scale " + index);
    assert.ok(q.start >= q.min && q.start <= q.max, "start off scale " + index);
    const step = q.step;
    [q.answer, q.trap, q.start].forEach(function (value) {
      const snapped = CapVol.snapVolume(value, q.min, q.max, step);
      assert.strictEqual(snapped, Math.round(value * 1000) / 1000, "not on tick " + index + " " + value);
    });
    if (q.dir === "up" && q.op === "to") assert.ok(q.delta > q.start);
    if (q.dir === "down" && q.op === "to") assert.ok(q.delta < q.start);
    assert.strictEqual(CapVol.classifyPour(q, q.answer), "correct");
    assert.strictEqual(CapVol.classifyPour(q, q.trap), "trap");
    const prompt = CapVol.pourPrompt(q);
    const text = prompt.before + prompt.keyword + prompt.after;
    assert.ok(text.indexOf("ml") === -1 && text.indexOf("ML") === -1, text);
    assert.ok(prompt.keyword === "升高了" || prompt.keyword === "升高至" || prompt.keyword === "下降了" || prompt.keyword === "下降至");
    const kinds = { by: 0, to: 0 };
    kinds[q.op] += 1;
  });
  const ops = Content.level2.questions.map(function (q) { return q.dir + q.op; });
  ["upby", "upto", "downby", "downto"].forEach(function (key) {
    assert.ok(ops.indexOf(key) !== -1, "missing pattern " + key);
  });
}

function testDraw() {
  const challenge = Object.assign({ trapezoid: false }, Content.level3.challenges[0]);
  assert.strictEqual(challenge.target, 350);
  assert.strictEqual(challenge.unit, "mL");
  assert.ok(challenge.prompt.indexOf("350 mL") !== -1);
  assert.ok(challenge.prompt.indexOf(" L") === -1);
  const box = { x: 40, y: 20, w: 280, h: 420 };
  const geom = CapVol.cupMetrics(box, challenge);
  assert.strictEqual(geom.unit, "mL");
  assert.strictEqual(geom.trapezoid, false);
  assert.ok(Math.abs((geom.topRight - geom.topLeft) - (geom.bottomRight - geom.bottomLeft)) < 0.001, "cup walls are not vertical");
  const y350 = geom.volumeToY(350);
  const y300 = geom.volumeToY(300);
  const y400 = geom.volumeToY(400);
  assert.ok(Math.abs(y350 - (y300 + y400) / 2) < 0.001, "350 mL is halfway between 300 and 400");
  const pourBox = { x: 500, y: 36, w: 250, h: 500 };
  const pourGeom = CapVol.cupMetrics(pourBox, { min: 0, max: 800, step: 100, unit: "mL" });
  const pourMid = pourGeom.volumeToY(400);
  assert.ok(Math.abs(pourMid - (pourGeom.volumeToY(300) + pourGeom.volumeToY(500)) / 2) < 0.001, "level 2 mid tick");
  const level2 = fs.readFileSync(path.join(root, "js/level2.js"), "utf8");
  assert.strictEqual(level2.indexOf("innerRight + 18"), -1, "level 2 scale is outside the cup");
  assert.strictEqual(level2.indexOf("scaleGutter"), -1, "level 2 water is shortened for the scale");
  assert.ok(level2.indexOf("setOrigin(1, 0.5)") !== -1, "level 2 labels are not inside the wall");
  const level3 = fs.readFileSync(path.join(root, "js/level3.js"), "utf8");
  assert.strictEqual(level3.indexOf("trapezoid: true"), -1, "level 3 cup is tapered");
  assert.ok(level3.indexOf("points.length > 1") !== -1, "drawn water line disappears");
  const cupdraw = fs.readFileSync(path.join(root, "js/cupdraw.js"), "utf8");
  assert.strictEqual(cupdraw.indexOf("trapezoid: true"), -1, "judgement cups are tapered");
  const battle = fs.readFileSync(path.join(root, "js/battle.js"), "utf8");
  assert.ok(battle.indexOf("}, 1300);") !== -1, "attack pose returns too quickly");
  const good = [];
  const left = geom.wallX(y350, "left");
  const right = geom.wallX(y350, "right");
  for (let x = left; x <= right; x += 3) good.push({ x: x, y: y350 });
  const ok = CapVol.evaluateWaterLine(geom, good, 350);
  assert.strictEqual(ok.code, "ok", JSON.stringify(ok));
  const mid = (left + right) / 2;
  const floating = [];
  for (let x = mid - 30; x <= mid + 30; x += 3) floating.push({ x: x, y: y350 });
  const bad = CapVol.evaluateWaterLine(geom, floating, 350);
  assert.strictEqual(bad.code, "floating");
  const lowY = geom.volumeToY(200);
  const low = [];
  for (let x = geom.wallX(lowY, "left"); x <= geom.wallX(lowY, "right"); x += 3) low.push({ x: x, y: lowY });
  const level = CapVol.evaluateWaterLine(geom, low, 350);
  assert.strictEqual(level.code, "level");
  Content.level3.challenges.forEach(function (item) {
    assert.strictEqual(item.unit === "L" || item.unit === "mL", true, item.prompt);
    if (item.unit === "mL") assert.ok(item.prompt.indexOf("mL") !== -1);
    if (item.unit === "L") assert.ok(item.prompt.indexOf(" L") !== -1);
    const spec = Object.assign({ trapezoid: false }, item);
    const g = CapVol.cupMetrics(box, spec);
    assert.ok(Math.abs((g.topRight - g.topLeft) - (g.bottomRight - g.bottomLeft)) < 0.001, "tapered cup");
    assert.ok(g.ticks.indexOf(item.min) !== -1);
    assert.ok(g.ticks.indexOf(item.max) !== -1);
    item.options.forEach(function (opt) {
      assert.notStrictEqual(opt.kind, "outside");
    });
    const correct = item.options.filter(function (opt) { return opt.kind === "correct"; });
    assert.strictEqual(correct.length, 1);
  });
}

function testUnitsInSource() {
  const files = ["index.html", "level1.html", "level2.html", "level3.html", "js/content.js", "js/logic.js", "js/level3.js"];
  files.forEach(function (file) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(!/\bml\b/.test(text), file + " contains ml");
    assert.ok(!/\bML\b/.test(text), file + " contains ML");
    assert.ok(text.indexOf("容積") === -1, file + " contains 容積");
  });
}

function testHeroGate() {
  ["level1.html", "level2.html", "level3.html"].forEach(function (file) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(text.indexOf("Hero.require()") !== -1, file + " does not gate the hero");
    assert.strictEqual(text.indexOf('src="assets/battle/player.png"'), -1, file + " hardcodes the boy");
  });
  ["js/level1.js", "js/level2.js", "js/level3.js"].forEach(function (file) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(text.indexOf("Hero.src()") !== -1, file + " does not use the chosen hero");
    assert.strictEqual(text.indexOf("assets/battle/player.png"), -1, file + " hardcodes the boy");
  });
  const select = fs.readFileSync(path.join(root, "select.html"), "utf8");
  assert.ok(select.indexOf("容量體積探險") !== -1);
  assert.ok(select.indexOf("校服主角") !== -1);
  assert.ok(select.indexOf("男探險家（校服）") !== -1);
  assert.ok(select.indexOf("女探險家（校服）") !== -1);
  assert.ok(select.indexOf("player-boy-idle.png") !== -1);
  assert.ok(select.indexOf("player-girl-idle.png") !== -1);
  const hero = fs.readFileSync(path.join(root, "js/hero.js"), "utf8");
  assert.ok(hero.indexOf("sessionStorage") !== -1);
  assert.ok(hero.indexOf("player-boy") !== -1);
  assert.ok(hero.indexOf("player-girl") !== -1);
  const battle = fs.readFileSync(path.join(root, "js/battle.js"), "utf8");
  assert.ok(battle.indexOf('"attack"') !== -1);
  assert.ok(battle.indexOf('"hit"') !== -1);
  ["player.png", "player-girl.png", "boss-level1.png", "boss-level2.png", "boss-level3.png"].forEach(function (file) {
    assert.strictEqual(fs.existsSync(path.join(root, "assets/battle", file)), false, file + " is an old still");
  });
  ["boy", "girl"].forEach(function (who) {
    ["idle", "attack", "hit"].forEach(function (pose) {
      assertRgba1024(path.join(root, "assets/battle/player-" + who + "-" + pose + ".png"));
    });
  });
  [1, 2, 3].forEach(function (level) {
    ["idle", "attack", "hit"].forEach(function (pose) {
      assertRgba1024(path.join(root, "assets/battle/boss-level" + level + "-" + pose + ".png"));
    });
  });
}

function assertRgba1024(file) {
  const buf = fs.readFileSync(file);
  assert.strictEqual(buf.toString("ascii", 12, 16), "IHDR", file);
  assert.strictEqual(buf.readUInt32BE(16), 1024, file);
  assert.strictEqual(buf.readUInt32BE(20), 1024, file);
  assert.strictEqual(buf[24], 8, file);
  assert.strictEqual(buf[25], 6, file);
}

function testNoOldMascot() {
  const files = fs.readdirSync(root).filter(function (name) { return name.endsWith(".html"); });
  fs.readdirSync(path.join(root, "js")).forEach(function (name) {
    if (name.endsWith(".js")) files.push(path.join("js", name));
  });
  files.forEach(function (file) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    assert.strictEqual(text.indexOf("水滴實驗員"), -1, file + " still names the old mascot");
    assert.strictEqual(text.indexOf("assets/mascot/"), -1, file + " still loads the old mascot");
    assert.strictEqual(text.indexOf("水滴衝擊"), -1, file + " still uses the old skill name");
  });
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(home.indexOf("跟隨校服探險家") !== -1, "home lead does not name the uniform explorer");
  assert.ok(home.indexOf("player-boy-idle.png") !== -1, "home has no fallback explorer");
  ["level1.html", "level2.html", "level3.html"].forEach(function (file) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(text.indexOf('id="player-label"') !== -1, file + " has no hero label");
  });
  const hero = fs.readFileSync(path.join(root, "js/hero.js"), "utf8");
  assert.ok(hero.indexOf("cue:") !== -1 || hero.indexOf("cue :") !== -1, "hero has no pose map");
  assert.ok(fs.readFileSync(path.join(root, "js/battle.js"), "utf8").indexOf("探險衝擊") !== -1);
}

function testDuel() {
  const bankContext = { console: console, globalThis: null };
  bankContext.globalThis = bankContext;
  vm.createContext(bankContext);
  vm.runInContext(fs.readFileSync(path.join(root, "js/duel-bank.js"), "utf8"), bankContext);
  const bank = bankContext.DuelBank;
  assert.strictEqual(bank.questions.length, 20, "duel bank should have 20 questions");
  const ids = {};
  bank.questions.forEach(function (item) {
    assert.ok(!ids[item.id], "duplicate id " + item.id);
    ids[item.id] = true;
    assert.ok(item.answer >= 0 && item.answer < item.choices.length, item.id);
    const blob = item.stem + item.choices.join("") + item.explain;
    assert.ok(!/\bml\b/.test(blob) && !/\bML\b/.test(blob), item.id + " unit case");
    assert.strictEqual(blob.indexOf("容積"), -1, item.id);
  });
  const text = JSON.stringify(bank.questions);
  ["cm³", "mL", "m³", "升高了", "升高至", "下降了", "下降至"].forEach(function (token) {
    assert.ok(text.indexOf(token) !== -1, "bank missing " + token);
  });
  let seed = 7;
  function rng() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }
  const dealt = bank.deal(rng);
  assert.strictEqual(dealt.length, 5, "a match plays 5 shared questions");
  const seen = {};
  dealt.forEach(function (item) {
    assert.ok(!seen[item.id], "repeat in match");
    seen[item.id] = true;
    assert.ok(item.choices.length >= 2, "both sides need options");
  });
  const fresh = { answer: 1, hp: [5, 5], answered: [false, false], closed: false };
  const firstCorrect = bank.score(fresh, 0, 1);
  assert.strictEqual(firstCorrect.accepted, true);
  assert.strictEqual(firstCorrect.correct, true);
  assert.strictEqual(firstCorrect.finished, true);
  assert.deepStrictEqual(firstCorrect.state.hp, [5, 4]);
  const ignored = bank.score(firstCorrect.state, 1, 0);
  assert.strictEqual(ignored.accepted, false);
  const firstWrong = bank.score(fresh, 0, 0);
  assert.strictEqual(firstWrong.finished, false);
  assert.deepStrictEqual(firstWrong.state.hp, [4, 5]);
  const catchUp = bank.score(firstWrong.state, 1, 1);
  assert.strictEqual(catchUp.accepted, true);
  assert.strictEqual(catchUp.correct, true);
  assert.strictEqual(catchUp.finished, true);
  assert.deepStrictEqual(catchUp.state.hp, [4, 5], "catch-up must not take a second HP");
  assert.strictEqual(catchUp.damaged, false);
  const bothWrong = bank.score(firstWrong.state, 1, 2);
  assert.strictEqual(bothWrong.finished, true);
  assert.deepStrictEqual(bothWrong.state.hp, [4, 4]);
  const repeat = bank.score(firstWrong.state, 0, 1);
  assert.strictEqual(repeat.accepted, false);
  const ko = bank.score({ answer: 1, hp: [1, 5], answered: [false, false], closed: false }, 0, 0);
  assert.strictEqual(ko.finished, true);
  assert.strictEqual(bank.winner(ko.state.hp, 1, 5), 1);
  assert.strictEqual(bank.winner([3, 3], 5, 5), "draw");
  assert.strictEqual(bank.winner([4, 2], 5, 5), 0);
  assert.strictEqual(bank.winner([4, 2], 2, 5), null);
  const duelPage = fs.readFileSync(path.join(root, "duel.html"), "utf8");
  const duelJs = fs.readFileSync(path.join(root, "js/duel.js"), "utf8");
  assert.ok(duelPage.indexOf("玩家一") !== -1);
  assert.ok(duelPage.indexOf("再來一局") !== -1);
  assert.ok(duelPage.indexOf('id="choices-0"') !== -1);
  assert.ok(duelPage.indexOf('id="choices-1"') !== -1);
  assert.ok(duelPage.indexOf("duel-layout") !== -1);
  const css = fs.readFileSync(path.join(root, "css/style.css"), "utf8");
  assert.ok(css.indexOf("minmax(96px, min(22vh, 200px))") !== -1, "levels keep the short battle row");
  assert.ok(css.indexOf("height: 7dvh") !== -1 && css.indexOf("42dvh") !== -1);
  assert.ok(css.indexOf(".duel-scene .fighter") !== -1 && css.indexOf("object-fit: contain") !== -1);
  assert.strictEqual(css.indexOf("object-fit: fill"), -1);
  assert.ok(css.indexOf("min-height: 64px") !== -1);
  assert.ok(css.indexOf("position: absolute") !== -1 && css.indexOf("min-height: 240px") !== -1, "portraits need a real box");
  assert.strictEqual(fs.readFileSync(path.join(root, "level1.html"), "utf8").indexOf("duel-layout"), -1);
  assert.strictEqual(duelPage.indexOf("hp-card boss"), -1);
  assert.ok(duelPage.indexOf('id="setup-p1"') !== -1 && duelPage.indexOf('id="setup-p2"') !== -1);
  assert.ok(duelJs.indexOf("function playAfterPopup") !== -1);
  ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "j3", "j4"].forEach(function (id) {
    const item = bank.questions.filter(function (q) { return q.id === id; })[0];
    assert.ok(item.cup && item.cup.water > 0 && item.cup.max >= item.cup.water, id + " cup");
    assert.ok(item.cup.unit === "mL" || item.cup.unit === "L" || item.cup.unit === "cm³", id);
  });
  assert.strictEqual(duelPage.indexOf("搶答"), -1);
  assert.strictEqual(duelPage.indexOf("輪流"), -1);
  assert.strictEqual(duelPage.indexOf("共 10 題"), -1);
  assert.strictEqual(duelJs.indexOf("搶答"), -1);
  assert.strictEqual(duelPage.indexOf("assets/mascot/"), -1);
  const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.ok(home.indexOf("duel.html") !== -1);
  assert.ok(home.indexOf("雙人對戰") !== -1);
  assert.ok(home.indexOf("同時") !== -1);
  assert.strictEqual(home.indexOf("輪流"), -1);
  assert.strictEqual(home.indexOf("共 10 題"), -1);
}

function testSfx() {
  const text = fs.readFileSync(path.join(root, "js/sfx.js"), "utf8");
  assert.ok(text.indexOf("capvol-mute") !== -1);
  assert.ok(text.indexOf("pointerdown") !== -1 && text.indexOf("touchstart") !== -1 && text.indexOf("click") !== -1);
  ["ok", "bad", "tap", "attack", "hit", "win", "lose", "draw"].forEach(function (name) {
    assert.ok(text.indexOf(name + ": function") !== -1, "missing cue " + name);
  });
  assert.strictEqual(text.indexOf("loop = true"), -1, "no looping audio");
  assert.ok(text.indexOf("0.34") !== -1, "correct cue should be louder than a whisper");
  const battle = fs.readFileSync(path.join(root, "js/battle.js"), "utf8");
  assert.ok(battle.indexOf("Sfx.ok") !== -1 && battle.indexOf("Sfx.attack") !== -1);
  assert.ok(battle.indexOf("Sfx.bad") !== -1 && battle.indexOf("Sfx.hit") !== -1);
  ["js/level2.js", "js/level3.js"].forEach(function (file) {
    const src = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(src.indexOf("Battle.hitBoss") !== -1, file);
    assert.ok(src.indexOf("Battle.hitPlayer") !== -1, file);
    assert.ok(src.indexOf("Sfx.win") !== -1 && src.indexOf("Sfx.lose") !== -1, file);
  });
  const duelJs = fs.readFileSync(path.join(root, "js/duel.js"), "utf8");
  ["tap", "attack", "hit", "win", "draw"].forEach(function (name) {
    assert.ok(duelJs.indexOf("Sfx." + name) !== -1, "duel missing " + name);
  });
  ["index.html", "duel.html", "level1.html", "level2.html", "level3.html"].forEach(function (file) {
    const page = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(page.indexOf("data-sound-toggle") !== -1, file);
    assert.ok(page.indexOf("data-sound-label") !== -1, file);
  });
  let starts = 0;
  let stops = 0;
  function Param() {}
  Param.prototype.setValueAtTime = function () {};
  Param.prototype.exponentialRampToValueAtTime = function () {};
  function Gain() { this.gain = new Param(); this.gain.value = 1; }
  Gain.prototype.connect = function () {};
  function Osc() { this.frequency = new Param(); this.type = "sine"; }
  Osc.prototype.connect = function () {};
  Osc.prototype.start = function () { starts += 1; };
  Osc.prototype.stop = function () { stops += 1; };
  function Buf() {}
  Buf.prototype.connect = function () {};
  Buf.prototype.start = function () { starts += 1; };
  Buf.prototype.stop = function () { stops += 1; };
  function Filter() { this.frequency = new Param(); }
  Filter.prototype.connect = function () {};
  function Ctx() { this.currentTime = 0; this.state = "running"; this.sampleRate = 8000; this.destination = {}; }
  Ctx.prototype.resume = function () { this.state = "running"; };
  Ctx.prototype.createGain = function () { return new Gain(); };
  Ctx.prototype.createDynamicsCompressor = function () {
    return { threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 0 }, attack: { value: 0 }, release: { value: 0 }, connect: function () {} };
  };
  Ctx.prototype.createOscillator = function () { return new Osc(); };
  Ctx.prototype.createBuffer = function () { return { getChannelData: function () { return new Float32Array(8); } }; };
  Ctx.prototype.createBufferSource = function () { return new Buf(); };
  Ctx.prototype.createBiquadFilter = function () { return new Filter(); };
  const store = {};
  const sandbox = {
    console: console,
    setTimeout: function (fn) { return setTimeout(fn, 0); },
    localStorage: { getItem: function (k) { return store[k] || null; }, setItem: function (k, v) { store[k] = v; } },
    document: { querySelectorAll: function () { return []; } },
    AudioContext: Ctx,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.addEventListener = function () {};
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/sfx.js"), "utf8"), sandbox);
  const sfx = sandbox.Sfx;
  sfx.init();
  sfx.ok();
  sfx.attack();
  const heard = starts;
  assert.ok(heard >= 4, "cues should start oscillators");
  sfx.toggle();
  assert.strictEqual(store["capvol-mute"], "1");
  assert.ok(stops > 0, "mute should stop current cues");
  const after = starts;
  sfx.bad();
  sfx.win();
  assert.strictEqual(starts, after, "muted cues stay silent");
  sfx.toggle();
  assert.strictEqual(store["capvol-mute"], "0");
  sfx.tap();
  assert.ok(starts > after);
}

testMazes();
testPour();
testDraw();
testUnitsInSource();
testHeroGate();
testNoOldMascot();
testDuel();
testSfx();
console.log("logic checks passed");
