(function () {
  "use strict";

  var questions = Content.level2.questions;
  var index = 0;
  var aim = 0;
  var aimed = false;
  var waterLevel = 0;
  var locked = false;
  var attempts = 0;
  var banked = false;
  var sessionStars = 0;
  var sceneRef = null;
  var finished = false;

  var promptEl = document.getElementById("prompt");
  var readout = document.getElementById("aim-readout");
  var feedback = document.getElementById("feedback");
  var pourBtn = document.getElementById("pour-btn");
  var retryBtn = document.getElementById("retry-btn");
  var nextBtn = document.getElementById("next-btn");
  var mascot = document.getElementById("mascot");
  var qIndex = document.getElementById("q-index");
  var hint = document.getElementById("hint");

  var BEAKER = { x: 500, y: 36, w: 250, h: 500 };
  var PIVOT = { x: 230, y: 430 };

  function current() { return questions[index]; }

  function updateStars() {
    document.getElementById("star-count").textContent = String(sessionStars);
  }

  function setMascot(name) {
    mascot.src = Hero.cue(name);
    mascot.alt = Hero.label() || "校服探險家";
  }

  function updateReadout() {
    if (!aimed) {
      readout.textContent = "拖動刻度來瞄準";
      return;
    }
    readout.textContent = "瞄準水位：" + CapVol.formatNum(aim) + " " + current().unit;
  }

  function loadQuestion() {
    var q = current();
    var parts = CapVol.pourPrompt(q);
    promptEl.innerHTML = parts.before + " <span class=\"keyword\">" + parts.keyword + "</span>" + parts.after;
    qIndex.textContent = "題目 " + (index + 1) + " / " + questions.length;
    aim = q.start;
    aimed = false;
    waterLevel = q.start;
    locked = false;
    attempts = 0;
    banked = false;
    finished = false;
    feedback.innerHTML = "";
    retryBtn.hidden = true;
    nextBtn.hidden = true;
    pourBtn.hidden = false;
    pourBtn.disabled = true;
    clearDockExtras();
    nextBtn.textContent = index === questions.length - 1 ? "完成關卡" : "下一題";
    setMascot("point");
    updateReadout();
    if (sceneRef) {
      sceneRef.pull = 0;
      sceneRef.rebuildLabels();
      sceneRef.dirty = true;
    }
  }

  function clearDockExtras() {
    pourBtn.parentElement.querySelectorAll("[data-dock-extra]").forEach(function (node) {
      node.remove();
    });
  }

  function addDockLink(href, label, kind) {
    var link = document.createElement("a");
    link.className = "btn " + kind;
    link.href = href;
    link.textContent = label;
    link.setAttribute("data-dock-extra", "1");
    pourBtn.parentElement.appendChild(link);
  }

  function showDone() {
    finished = true;
    locked = true;
    Progress.record("level2", sessionStars, true);
    promptEl.textContent = "第二關完成！你已練習「升高了」「升高至」「下降了」和「下降至」。";
    feedback.innerHTML = "<div class=\"banner ok\"><strong>目前星星 " + sessionStars + "</strong><p>回主頁可以繼續其他關卡。</p></div>";
    pourBtn.hidden = true;
    nextBtn.hidden = true;
    retryBtn.hidden = true;
    setMascot("cheer");
    if (window.Sfx && Sfx.win) Sfx.win();
    addDockLink("index.html", "回主頁", "teal");
  }

  function onPoured() {
    var q = current();
    var kind = CapVol.classifyPour(q, aim);
    var fb = CapVol.pourFeedback(q, kind, aim);
    attempts += 1;
    var cls = fb.ok ? "ok" : "bad";
    feedback.innerHTML = "<div class=\"banner " + cls + "\"><strong>" + fb.title + "</strong><p>" + fb.body + "</p></div>";
    if (fb.ok) {
      if (!banked) {
        sessionStars += CapVol.starsForAttempt(attempts);
        banked = true;
        updateStars();
        Progress.record("level2", sessionStars, index === questions.length - 1);
      }
      var blow = Battle.hitBoss();
      setMascot("cheer");
      pourBtn.disabled = true;
      if (blow.bossDead) {
        finished = true;
        window.setTimeout(function () { if (window.Sfx && Sfx.win) Sfx.win(); }, 1200);
        nextBtn.hidden = true;
        addDockLink("level3.html", "下一關", "teal");
        addDockLink("index.html", "回主頁", "ghost");
      } else {
        nextBtn.hidden = false;
      }
    } else {
      var hurt = Battle.hitPlayer();
      setMascot("oops");
      if (hurt.playerDead) {
        finished = true;
        window.setTimeout(function () { if (window.Sfx && Sfx.lose) Sfx.lose(); }, 1200);
        retryBtn.hidden = true;
        feedback.innerHTML = "<div class=\"banner bad\"><strong>體力用盡</strong><p>再挑戰一次，魔王的體力會回復。</p></div>";
        var again = document.createElement("button");
        again.type = "button";
        again.className = "btn orange";
        again.textContent = "再試一次";
        again.setAttribute("data-dock-extra", "1");
        again.addEventListener("click", restartLevel);
        pourBtn.parentElement.appendChild(again);
      } else {
        retryBtn.hidden = false;
        if (kind === "trap") hint.open = true;
      }
    }
  }

  function restartLevel() {
    index = 0;
    sessionStars = 0;
    finished = false;
    updateStars();
    Battle.start({
      playerMax: 8,
      bossMax: questions.length,
      bossName: "水位魔王",
      bossSrc: "assets/battle/boss-level2-idle.png",
      playerSrc: Hero.src(),
    });
    loadQuestion();
  }

  function pour() {
    if (!aimed || locked || finished) return;
    locked = true;
    pourBtn.disabled = true;
    sceneRef.animatePour(aim, function () {
      onPoured();
    });
  }

  retryBtn.addEventListener("click", function () {
    var q = current();
    locked = false;
    aimed = false;
    aim = q.start;
    waterLevel = q.start;
    feedback.innerHTML = "";
    retryBtn.hidden = true;
    pourBtn.disabled = true;
    setMascot("point");
    updateReadout();
    if (sceneRef) sceneRef.dirty = true;
  });

  nextBtn.addEventListener("click", function () {
    if (index === questions.length - 1) {
      showDone();
      return;
    }
    index += 1;
    loadQuestion();
  });

  pourBtn.addEventListener("click", pour);

  document.addEventListener("keydown", function (event) {
    if (finished || locked) return;
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown" && event.key !== "Enter") return;
    var q = current();
    if (event.key === "Enter") {
      event.preventDefault();
      pour();
      return;
    }
    event.preventDefault();
    var delta = event.key === "ArrowUp" ? q.step : -q.step;
    var base = aimed ? aim : q.start;
    aim = CapVol.snapVolume(base + delta, q.min, q.max, q.step);
    aimed = true;
    pourBtn.disabled = false;
    updateReadout();
    if (sceneRef) sceneRef.dirty = true;
  });

  class PourScene extends Phaser.Scene {
    constructor() { super("pour"); }

    create() {
      sceneRef = this;
      this.g = this.add.graphics();
      this.g.setDepth(1);
      this.labels = this.add.container(0, 0);
      this.labels.setDepth(2);
      this.pull = 0;
      this.pulling = false;
      this.aiming = false;
      this.pouring = false;
      this.streamT = 0;
      this.dirty = true;
      var self = this;
      this.input.on("pointerdown", function (pointer) {
        if (locked || finished) return;
        self.downX = pointer.worldX;
        self.pulling = pointer.worldX < 460;
        self.aiming = true;
        self.pull = 0;
        self.setAimFromY(pointer.worldY);
      });
      this.input.on("pointermove", function (pointer) {
        if (!self.aiming || locked) return;
        self.setAimFromY(pointer.worldY);
        if (self.pulling) self.pull = Math.max(0, self.downX - pointer.worldX);
        self.dirty = true;
      });
      this.input.on("pointerup", function () {
        if (!self.aiming) return;
        var fire = self.pulling && self.pull > 40 && aimed;
        self.aiming = false;
        self.pulling = false;
        self.pull = 0;
        self.dirty = true;
        if (fire) pour();
      });
      this.rebuildLabels();
    }

    setAimFromY(y) {
      var q = current();
      var geom = CapVol.cupMetrics(BEAKER, q);
      aim = CapVol.snapVolume(geom.yToVolume(y), q.min, q.max, q.step);
      aimed = true;
      pourBtn.disabled = locked;
      updateReadout();
      this.dirty = true;
    }

    rebuildLabels() {
      this.labels.removeAll(true);
      var q = current();
      var geom = CapVol.cupMetrics(BEAKER, q);
      var every = geom.ticks.length > 12 ? 2 : 1;
      var unitX = geom.wallX(geom.innerTop + 28, "right") - 12;
      var unit = this.add.text(unitX, geom.innerTop + 28, q.unit, {
        fontFamily: "Noto Sans TC, sans-serif",
        fontSize: "22px",
        color: "#0A7F8A",
        fontStyle: "bold",
      });
      unit.setOrigin(1, 0.5);
      this.labels.add(unit);
      for (var i = 0; i < geom.ticks.length; i += 1) {
        if (i % every !== 0) continue;
        var y = geom.volumeToY(geom.ticks[i]);
        var label = this.add.text(geom.wallX(y, "right") - 28, y, CapVol.formatNum(geom.ticks[i]), {
          fontFamily: "Noto Sans TC, sans-serif",
          fontSize: "16px",
          color: "#163A45",
          fontStyle: "bold",
        });
        label.setOrigin(1, 0.5);
        this.labels.add(label);
      }
    }

    animatePour(target, done) {
      var self = this;
      var start = waterLevel;
      var proxy = { t: 0 };
      this.pouring = true;
      this.tweens.add({
        targets: proxy,
        t: 1,
        duration: 720,
        onUpdate: function () {
          waterLevel = start + (target - start) * proxy.t;
          self.streamT = proxy.t;
          self.dirty = true;
        },
        onComplete: function () {
          waterLevel = target;
          self.pouring = false;
          self.streamT = 0;
          self.dirty = true;
          done();
        },
      });
    }

    update() {
      if (!this.dirty) return;
      this.redraw();
      this.dirty = false;
    }

    redraw() {
      var q = current();
      var geom = CapVol.cupMetrics(BEAKER, q);
      var g = this.g;
      g.clear();
      var aimY = geom.volumeToY(aimed ? aim : q.start);
      var angle = Math.atan2(aimY - PIVOT.y, geom.innerLeft - PIVOT.x);
      var muzzle = {
        x: PIVOT.x + Math.cos(angle) * 118,
        y: PIVOT.y + Math.sin(angle) * 118,
      };

      g.fillStyle(0x163a45, 1);
      g.fillCircle(170, 500, 24);
      g.fillCircle(250, 500, 24);
      g.fillStyle(0x0e9aa7, 1);
      g.fillRoundedRect(140, 456, 150, 30, 10);
      g.lineStyle(26, 0xff7a1a, 1);
      g.lineBetween(PIVOT.x, PIVOT.y, muzzle.x, muzzle.y);
      g.fillStyle(0x0a7f8a, 1);
      g.fillCircle(PIVOT.x, PIVOT.y, 18);

      if (this.pull > 0) {
        var back = Math.min(this.pull, 90);
        var dx = muzzle.x - Math.cos(angle) * (24 + back);
        var dy = muzzle.y - Math.sin(angle) * (24 + back);
        g.lineStyle(3, 0x163a45, 1);
        g.lineBetween(PIVOT.x + 10, PIVOT.y, dx, dy);
        g.fillStyle(0x8fd8f7, 1);
        g.fillCircle(dx, dy, 12);
      }

      g.lineStyle(6, 0x1565c0, 1);
      g.beginPath();
      g.moveTo(geom.innerLeft - geom.spout, geom.innerTop + 10);
      g.lineTo(geom.innerLeft, geom.innerTop);
      g.lineTo(geom.innerLeft, geom.innerBottom);
      g.lineTo(geom.innerRight, geom.innerBottom);
      g.lineTo(geom.innerRight, geom.innerTop);
      g.lineTo(geom.innerRight + 12, geom.innerTop);
      g.strokePath();

      var wy = geom.volumeToY(waterLevel);
      var waterLeft = geom.wallX(wy, "left");
      var waterRight = geom.wallX(wy, "right");
      g.fillStyle(0x7fe0ef, 0.95);
      g.fillRect(waterLeft, wy, waterRight - waterLeft, geom.innerBottom - wy);
      g.lineStyle(4, 0x0e9aa7, 1);
      g.lineBetween(waterLeft, wy, waterRight, wy);

      g.lineStyle(2, 0x1565c0, 1);
      var every = geom.ticks.length > 12 ? 2 : 1;
      for (var i = 0; i < geom.ticks.length; i += 1) {
        var ty = geom.volumeToY(geom.ticks[i]);
        var len = i % every === 0 ? 18 : 9;
        var rx = geom.wallX(ty, "right");
        g.lineBetween(rx - 6 - len, ty, rx - 6, ty);
      }

      if (Math.abs(waterLevel - q.start) > 0.001) {
        var sy = geom.volumeToY(q.start);
        g.lineStyle(2, 0x0a7f8a, 0.9);
        g.lineBetween(geom.wallX(sy, "left"), sy, geom.wallX(sy, "right"), sy);
      }

      if (aimed) {
        g.lineStyle(3, 0xff7a1a, 1);
        g.lineBetween(geom.wallX(aimY, "left"), aimY, geom.wallX(aimY, "right"), aimY);
      }

      if (this.pouring) {
        var cpx = (muzzle.x + geom.innerLeft) / 2;
        var cpy = Math.min(muzzle.y, aimY) - 80;
        g.fillStyle(0x3ec6e0, 1);
        for (var d = 0; d < 6; d += 1) {
          var t = Math.min(1, this.streamT + d * 0.06);
          var u = 1 - t;
          var x = u * u * muzzle.x + 2 * u * t * cpx + t * t * geom.innerLeft;
          var y = u * u * muzzle.y + 2 * u * t * cpy + t * t * aimY;
          g.fillCircle(x, y, 7);
        }
      }
    }
  }

  document.fonts.ready.then(function () {
    Sfx.init();
    updateStars();
    Battle.start({
      playerMax: 8,
      bossMax: questions.length,
      bossName: "水位魔王",
      bossSrc: "assets/battle/boss-level2-idle.png",
      playerSrc: Hero.src(),
      line: "分清「了」和「至」，答對便攻擊",
    });
    loadQuestion();
    new Phaser.Game({
      type: Phaser.AUTO,
      parent: "pour-host",
      backgroundColor: "#f4fbfe",
      width: 960,
      height: 600,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: PourScene,
    });
  });

  window.Level2 = {
    pour: pour,
    get aim() { return aim; },
  };
})();
