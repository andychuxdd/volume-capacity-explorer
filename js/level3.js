(function () {
  "use strict";

  var challenges = Content.level3.challenges;
  var index = 0;
  var drawAttempts = 0;
  var judgeAttempts = 0;
  var drawSolved = false;
  var judgeSolved = false;
  var drawBanked = false;
  var judgeBanked = false;
  var roundBanked = false;
  var sessionStars = 0;
  var points = [];
  var drawing = false;
  var result = null;
  var splashUntil = 0;
  var selected = null;
  var geom = null;
  var cssW = 320;
  var cssH = 280;
  var finished = false;

  var canvas = document.getElementById("draw-canvas");
  var ctx = canvas.getContext("2d");
  var splashImg = new Image();
  splashImg.src = "assets/sprites/splash.png";

  function current() { return challenges[index]; }

  function updateStars() {
    document.getElementById("star-count").textContent = String(sessionStars);
  }

  function setMascot(name) {
    var img = document.getElementById("mascot");
    img.src = Hero.cue(name);
    img.alt = Hero.label() || "校服探險家";
  }

  function banner(host, fb) {
    host.innerHTML = "<div class=\"banner " + (fb.ok ? "ok" : "bad") + "\"><strong>" + fb.title + "</strong><p>" + fb.body + "</p></div>";
  }

  function layout() {
    var rect = canvas.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    cssW = Math.max(240, rect.width || 320);
    cssH = Math.max(220, rect.height || 280);
    var bw = Math.round(cssW * dpr);
    var bh = Math.round(cssH * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var c = current();
    geom = CapVol.cupMetrics({
      x: cssW * 0.06,
      y: 8,
      w: cssW * 0.88,
      h: cssH - 16,
    }, {
      min: c.min,
      max: c.max,
      step: c.step,
      unit: c.unit,
      trapezoid: false,
    });
    document.getElementById("scale-readout").textContent =
      "杯內刻度由 " + CapVol.formatNum(c.min) + " " + c.unit +
      " 到 " + CapVol.formatNum(c.max) + " " + c.unit +
      "。請畫出 " + CapVol.formatNum(c.target) + " " + c.unit + "。";
  }

  function render() {
    layout();
    var c = current();
    var state = {
      cssW: cssW,
      cssH: cssH,
      fontSize: cssH < 260 ? 15 : 20,
      splash: Date.now() < splashUntil,
      splashImage: splashImg,
      livePoints: points.length > 1 ? points : null,
    };
    if (drawSolved) state.water = c.target;
    else if (result && result.code === "level") {
      state.water = result.volume;
      state.wrongFill = true;
    } else if (result && result.meanY != null && result.code !== "short") {
      state.stroke = { x1: result.minX, x2: result.maxX, y: result.meanY, color: "#E85D4C" };
    }
    if (!drawSolved && drawAttempts >= 2) state.ghostY = geom.volumeToY(c.target);
    CupDraw.drawCup2D(ctx, geom, state);
    canvas.dataset.unit = c.unit;
    canvas.dataset.target = String(c.target);
  }

  function clipPoint(p) {
    if (!geom) return null;
    if (p.y < geom.innerTop || p.y > geom.innerBottom) return null;
    var left = geom.wallX(p.y, "left");
    var right = geom.wallX(p.y, "right");
    if (p.x < left - 14 || p.x > right + 14) return null;
    return { x: Math.max(left, Math.min(right, p.x)), y: p.y };
  }

  function localPoint(event) {
    var rect = canvas.getBoundingClientRect();
    return clipPoint({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  function judgeMessage(opt) {
    if (opt.kind === "correct") {
      return { ok: true, title: "太棒了！正確！", body: "正確：由一邊內緣畫到另一邊，水由杯底填到水平線。" };
    }
    if (opt.kind === "floating") {
      return { ok: false, title: "再想一想！錯誤", body: "錯誤：線在杯內但未接到杯緣。" };
    }
    if (opt.kind === "slant") {
      return { ok: false, title: "再想一想！錯誤", body: "錯誤：水面傾斜。" };
    }
    return { ok: false, title: "再想一想！錯誤", body: "錯誤：沒有由杯緣開始。" };
  }

  function paintOption(node, opt) {
    var rect = node.getBoundingClientRect();
    var w = Math.max(160, rect.width || 240);
    var h = 180;
    var ratio = window.devicePixelRatio || 1;
    node.width = Math.round(w * ratio);
    node.height = Math.round(h * ratio);
    var context = node.getContext("2d");
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    node.dataset.unit = current().unit;
    CupDraw.drawJudgement(context, w, h, current(), opt.kind);
  }

  function buildOptions() {
    var host = document.getElementById("options");
    host.innerHTML = "";
    selected = null;
    current().options.forEach(function (opt, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = "<span class=\"letter\">" + opt.key + "</span><span style=\"display:block;min-width:0\"><canvas></canvas><span class=\"mark\"></span></span>";
      button.addEventListener("click", function () {
        if (judgeSolved || finished) return;
        selected = i;
        host.querySelectorAll(".option").forEach(function (el, n) {
          el.setAttribute("aria-pressed", n === i ? "true" : "false");
        });
      });
      host.appendChild(button);
    });
    window.requestAnimationFrame(function () {
      host.querySelectorAll("canvas").forEach(function (node, i) {
        paintOption(node, current().options[i]);
      });
    });
  }

  function load() {
    var c = current();
    drawAttempts = 0;
    judgeAttempts = 0;
    drawSolved = false;
    judgeSolved = false;
    drawBanked = false;
    judgeBanked = false;
    roundBanked = false;
    points = [];
    result = null;
    splashUntil = 0;
    finished = false;
    document.getElementById("task-progress").textContent = (index + 1) + "/" + challenges.length;
    document.getElementById("draw-prompt").textContent = c.prompt;
    document.getElementById("judge-lead").textContent = c.judgeLead;
    document.getElementById("draw-feedback").innerHTML = "";
    document.getElementById("judge-feedback").innerHTML = "";
    document.getElementById("next").hidden = true;
    document.getElementById("submit").disabled = false;
    document.getElementById("play-area").hidden = false;
    document.querySelector(".action-bar").hidden = false;
    document.getElementById("done").hidden = true;
    setMascot("point");
    buildOptions();
    render();
  }

  function restartLevel() {
    index = 0;
    sessionStars = 0;
    updateStars();
    Battle.start({
      playerMax: 6,
      bossMax: challenges.length,
      bossName: "刻度魔王",
      bossSrc: "assets/battle/boss-level3-idle.png",
      playerSrc: Hero.src(),
      line: "畫對水位線便攻擊魔王",
    });
    load();
  }

  function maybeAdvance() {
    if (!(drawSolved && judgeSolved) || roundBanked) return;
    roundBanked = true;
    var blow = Battle.hitBoss();
    document.getElementById("submit").disabled = true;
    if (blow.bossDead) {
      window.setTimeout(function () { if (window.Sfx && Sfx.win) Sfx.win(); }, 1200);
      Progress.record("level3", sessionStars, true);
      document.getElementById("play-area").hidden = true;
      document.querySelector(".action-bar").hidden = true;
      document.getElementById("done").hidden = false;
      document.getElementById("done-text").textContent = "你得到 " + sessionStars + " 顆星星。水位線要由杯的內緣畫到另一邊內緣。";
      var victory = document.getElementById("victory-hero");
      if (victory) {
        victory.src = Hero.src("attack");
        victory.alt = Hero.label() || "校服探險家";
      }
      return;
    }
    document.getElementById("next").hidden = false;
  }

  canvas.addEventListener("pointerdown", function (event) {
    if (drawSolved || finished) return;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    drawing = true;
    var p = localPoint(event);
    points = p ? [p] : [];
    result = null;
    render();
  });

  canvas.addEventListener("pointermove", function (event) {
    if (!drawing) return;
    event.preventDefault();
    var p = localPoint(event);
    if (p) points.push(p);
    render();
  });

  function endStroke() {
    drawing = false;
    if (!drawSolved && points.length > 1 && geom) {
      var minX = Infinity;
      var maxX = -Infinity;
      var sumY = 0;
      points.forEach(function (p) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        sumY += p.y;
      });
      var meanY = sumY / points.length;
      var left = geom.wallX(meanY, "left");
      var right = geom.wallX(meanY, "right");
      if (minX <= left + geom.tol && maxX >= right - geom.tol) {
        points = [];
        var steps = 28;
        for (var i = 0; i <= steps; i += 1) {
          points.push({ x: left + (right - left) * (i / steps), y: meanY });
        }
      }
    }
    render();
  }

  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", endStroke);

  document.getElementById("clear").addEventListener("click", function () {
    if (drawSolved) return;
    points = [];
    result = null;
    splashUntil = 0;
    document.getElementById("draw-feedback").innerHTML = "";
    setMascot("point");
    render();
  });

  document.getElementById("submit").addEventListener("click", function () {
    if (finished || (drawSolved && judgeSolved)) return;
    var c = current();
    if (!drawSolved) {
      result = CapVol.evaluateWaterLine(geom, points, c.target);
      var drawFb = CapVol.lineFeedback(result, c.target, c.unit);
      if (result.code === "short") {
        banner(document.getElementById("draw-feedback"), drawFb);
        return;
      }
      drawAttempts += 1;
      if (result.ok) {
        drawSolved = true;
        if (!drawBanked) {
          sessionStars += CapVol.starsForAttempt(drawAttempts);
          drawBanked = true;
          updateStars();
          Progress.record("level3", sessionStars, false);
        }
        setMascot("cheer");
      } else if (drawFb.splash) {
        splashUntil = Date.now() + 1200;
        setMascot("oops");
      }
      banner(document.getElementById("draw-feedback"), drawFb);
      render();
    }
    if (selected == null) {
      banner(document.getElementById("judge-feedback"), {
        ok: false,
        title: "請先選擇",
        body: "請選擇判斷題的答案，再按提交答案。",
      });
      return;
    }
    if (!judgeSolved) {
      judgeAttempts += 1;
      var opt = c.options[selected];
      var judgeFb = judgeMessage(opt);
      var marks = document.querySelectorAll(".option .mark");
      if (opt.kind === "correct") {
        judgeSolved = true;
        if (!judgeBanked) {
          sessionStars += CapVol.starsForAttempt(judgeAttempts);
          judgeBanked = true;
          updateStars();
          Progress.record("level3", sessionStars, false);
        }
        marks.forEach(function (mark, i) {
          mark.textContent = i === selected ? "正確" : "";
          mark.className = "mark" + (i === selected ? " ok" : "");
        });
      } else {
        marks.forEach(function (mark, i) {
          mark.textContent = i === selected ? "錯誤" : "";
          mark.className = "mark" + (i === selected ? " bad" : "");
        });
      }
      banner(document.getElementById("judge-feedback"), judgeFb);
    }
    if (drawSolved && judgeSolved) {
      maybeAdvance();
      return;
    }
    var hurt = Battle.hitPlayer();
    if (hurt.playerDead) {
      finished = true;
      window.setTimeout(function () { if (window.Sfx && Sfx.lose) Sfx.lose(); }, 1200);
      document.getElementById("submit").disabled = true;
      banner(document.getElementById("draw-feedback"), {
        ok: false,
        title: "體力用盡",
        body: "再挑戰一次。魔王的體力會回復。",
      });
      var again = document.createElement("button");
      again.type = "button";
      again.className = "btn orange";
      again.textContent = "再試一次";
      again.addEventListener("click", restartLevel);
      document.getElementById("draw-feedback").appendChild(again);
    }
  });

  document.getElementById("next").addEventListener("click", function () {
    if (index >= challenges.length - 1) return;
    index += 1;
    load();
  });

  document.getElementById("again").addEventListener("click", restartLevel);

  window.addEventListener("resize", function () {
    render();
    document.querySelectorAll("#options canvas").forEach(function (node, i) {
      if (current().options[i]) paintOption(node, current().options[i]);
    });
  });

  document.fonts.ready.then(function () {
    Sfx.init();
    updateStars();
    Battle.start({
      playerMax: 6,
      bossMax: challenges.length,
      bossName: "刻度魔王",
      bossSrc: "assets/battle/boss-level3-idle.png",
      playerSrc: Hero.src(),
      line: "畫對水位線便攻擊魔王",
    });
    load();
  });
})();
