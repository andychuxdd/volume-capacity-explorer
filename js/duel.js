(function () {
  "use strict";

  var HP_MAX = 5;
  var EFFECT_MS = 1300;
  var RESULT_MS = 1500;
  var heroes = ["", ""];
  var hp = [HP_MAX, HP_MAX];
  var round = [];
  var index = 0;
  var questionStamp = 0;
  var race = null;
  var blowToken = 0;

  var setup = document.getElementById("duel-setup");
  var setupDock = document.getElementById("setup-dock");
  var match = document.getElementById("duel-match");
  var boards = document.getElementById("duel-boards");
  var endActions = document.getElementById("duel-end-actions");
  var setupNext = document.getElementById("setup-next");
  var nextBtn = document.getElementById("duel-next");
  var sheet = document.getElementById("sheet");
  var sheetKicker = document.getElementById("sheet-kicker");
  var sheetTitle = document.getElementById("sheet-title");
  var sheetBody = document.getElementById("sheet-body");
  var endPanel = document.getElementById("duel-end");

  function playerName(side) {
    return side === 0 ? "玩家一" : "玩家二";
  }

  function setSprite(side, pose) {
    var img = document.getElementById(side === 0 ? "duel-left" : "duel-right");
    if (!img || !heroes[side]) return;
    img.src = DuelBank.sprite(heroes[side], pose);
    img.alt = playerName(side) + "　" + DuelBank.heroLabel(heroes[side]);
  }

  function renderHp() {
    [0, 1].forEach(function (side) {
      var fill = document.getElementById(side === 0 ? "p1-hp-fill" : "p2-hp-fill");
      var text = document.getElementById(side === 0 ? "p1-hp-text" : "p2-hp-text");
      var card = document.getElementById(side === 0 ? "p1-card" : "p2-card");
      if (fill) fill.style.width = (hp[side] / HP_MAX) * 100 + "%";
      if (text) text.textContent = hp[side] + " / " + HP_MAX;
      if (card) card.classList.toggle("low", hp[side] > 0 && hp[side] / HP_MAX <= 0.34);
    });
  }

  function renderLabels() {
    [0, 1].forEach(function (side) {
      var node = document.getElementById(side === 0 ? "p1-label" : "p2-label");
      var board = document.getElementById("board-label-" + side);
      var hero = heroes[side] ? DuelBank.heroLabel(heroes[side]) : "未選擇";
      var text = playerName(side) + "　" + hero;
      if (node) node.textContent = text;
      if (board) board.textContent = playerName(side);
    });
  }

  function showRace() {
    var open = race && !race.closed;
    document.getElementById("p1-card").classList.toggle("is-turn", !!(open && !race.answered[0]));
    document.getElementById("p2-card").classList.toggle("is-turn", !!(open && !race.answered[1]));
    var banner = document.getElementById("battle-banner");
    if (banner) banner.textContent = open ? "同時作答" : "這一題結束";
  }

  function hideSheet() {
    sheet.hidden = true;
  }

  function showSheet(kicker, title, body, label, onClick) {
    sheetKicker.textContent = kicker;
    sheetTitle.textContent = title;
    sheetBody.textContent = body;
    nextBtn.hidden = false;
    nextBtn.textContent = label;
    nextBtn.onclick = onClick;
    sheet.hidden = false;
  }

  function shake(hard) {
    var node = document.querySelector(".battle-scene");
    if (!node) return;
    node.classList.remove("shake", "shake-hard");
    void node.offsetWidth;
    node.classList.add(hard ? "shake-hard" : "shake");
    setTimeout(function () { node.classList.remove("shake", "shake-hard"); }, hard ? 1400 : 1200);
  }

  function flashScene() {
    var node = document.querySelector(".battle-scene");
    if (!node) return;
    var veil = document.createElement("div");
    veil.className = "battle-flash";
    node.appendChild(veil);
    setTimeout(function () { veil.remove(); }, 900);
  }

  function floatText(side, text, kind) {
    var node = document.querySelector(".battle-scene");
    var fighter = document.getElementById(side === 0 ? "duel-left" : "duel-right");
    if (!node || !fighter) return;
    var label = document.createElement("div");
    label.className = "dmg " + kind;
    label.textContent = text;
    var host = node.getBoundingClientRect();
    var rect = fighter.getBoundingClientRect();
    label.style.left = (rect.left - host.left + rect.width * 0.42) + "px";
    label.style.top = (rect.top - host.top + rect.height * 0.18) + "px";
    node.appendChild(label);
    setTimeout(function () { label.remove(); }, 1400);
  }

  function castSkill(name) {
    var node = document.querySelector(".battle-scene");
    if (!node) return;
    var pop = document.createElement("div");
    pop.className = "skill-pop";
    pop.textContent = name;
    node.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 1400);
  }

  function burst(side) {
    var node = document.querySelector(".battle-scene");
    var fighter = document.getElementById(side === 0 ? "duel-left" : "duel-right");
    if (!node || !fighter) return;
    var hit = document.createElement("div");
    hit.className = "hit-burst";
    var host = node.getBoundingClientRect();
    var rect = fighter.getBoundingClientRect();
    hit.style.left = (rect.left - host.left + rect.width * 0.5) + "px";
    hit.style.top = (rect.top - host.top + rect.height * 0.38) + "px";
    node.appendChild(hit);
    setTimeout(function () { hit.remove(); }, 1200);
  }

  function pose(side, name) {
    var img = document.getElementById(side === 0 ? "duel-left" : "duel-right");
    if (!img) return;
    img.classList.remove("lunge", "hurt");
    void img.offsetWidth;
    if (name === "attack") img.classList.add("lunge");
    if (name === "hit") img.classList.add("hurt");
    setSprite(side, name === "attack" || name === "hit" ? name : "idle");
    if (name === "idle") return;
    setTimeout(function () {
      img.classList.remove("lunge", "hurt");
      setSprite(side, "idle");
    }, EFFECT_MS);
  }

  function outcomeText(result) {
    if (result === "draw") return "平手";
    return playerName(result) + " 勝出";
  }

  function showEnd(result) {
    document.getElementById("p1-card").classList.remove("is-turn");
    document.getElementById("p2-card").classList.remove("is-turn");
    document.getElementById("battle-banner").textContent = outcomeText(result);
    endPanel.hidden = false;
    document.getElementById("duel-question").hidden = true;
    boards.hidden = true;
    endActions.hidden = false;
    document.getElementById("end-title").textContent = outcomeText(result);
    document.getElementById("end-body").textContent =
      "玩家一 " + hp[0] + " 點體力，玩家二 " + hp[1] + " 點體力。";
    if (window.Sfx) {
      if (result === "draw" && window.Sfx.draw) window.Sfx.draw();
      else if (window.Sfx.win) window.Sfx.win();
    }
  }

  function lockBoard(side, choiceIndex, correct) {
    var host = document.getElementById("choices-" + side);
    if (!host) return;
    host.querySelectorAll("button").forEach(function (button, buttonIndex) {
      button.disabled = true;
      if (buttonIndex === choiceIndex) {
        button.classList.add("is-picked");
        button.classList.add(correct ? "is-right" : "is-wrong");
      }
    });
  }

  function clearFx() {
    [0, 1].forEach(function (side) {
      var img = document.getElementById(side === 0 ? "duel-left" : "duel-right");
      if (!img) return;
      img.classList.remove("lunge", "hurt");
      setSprite(side, "idle");
    });
    var node = document.querySelector(".duel-scene");
    if (!node) return;
    node.classList.remove("shake", "shake-hard");
    node.querySelectorAll(".dmg, .skill-pop, .hit-burst, .battle-flash").forEach(function (el) {
      el.remove();
    });
  }

  function cupMarkup(spec) {
    var max = spec.max;
    var water = Math.max(0, Math.min(max, spec.water));
    var top = 16;
    var bottom = 172;
    var left = 28;
    var right = 132;
    var innerTop = 28;
    var innerBottom = 164;
    var innerLeft = 38;
    var innerRight = 122;
    var span = innerBottom - innerTop;
    var y = innerBottom - (water / max) * span;
    var ticks = 4;
    var html = '<svg class="duel-cup" viewBox="0 0 160 188" role="img" aria-label="量杯側視圖">';
    html += '<rect x="' + innerLeft + '" y="' + y + '" width="' + (innerRight - innerLeft) + '" height="' + (innerBottom - y) + '" fill="#8FD8F7"/>';
    html += '<line x1="' + innerLeft + '" y1="' + y + '" x2="' + innerRight + '" y2="' + y + '" stroke="#0E9AA7" stroke-width="3"/>';
    for (var i = 0; i <= ticks; i += 1) {
      var ty = innerBottom - (i / ticks) * span;
      var val = max * i / ticks;
      var label = Math.abs(val - Math.round(val)) < 0.05 ? String(Math.round(val)) : val.toFixed(1);
      html += '<line x1="' + (innerRight - 18) + '" y1="' + ty + '" x2="' + (innerRight - 2) + '" y2="' + ty + '" stroke="#163A45" stroke-width="2"/>';
      html += '<text x="' + (innerRight - 20) + '" y="' + (ty + 4) + '" text-anchor="end" font-size="11" fill="#163A45">' + label + "</text>";
    }
    html += '<text x="' + left + '" y="13" font-size="12" fill="#163A45">' + spec.unit + "</text>";
    html += '<path d="M' + left + " " + top + " V" + bottom + " H" + right + " V" + top + '" fill="none" stroke="#1565C0" stroke-width="4"/>';
    html += "</svg>";
    return html;
  }

  function showCup(spec) {
    var host = document.getElementById("duel-cup");
    if (!host) return;
    if (!spec) {
      host.hidden = true;
      host.innerHTML = "";
      return;
    }
    host.hidden = false;
    host.innerHTML = cupMarkup(spec);
  }

  function fillBoard(side, q) {
    var host = document.getElementById("choices-" + side);
    host.innerHTML = "";
    q.choices.forEach(function (text, choiceIndex) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.textContent = text;
      button.addEventListener("click", function () { answer(side, choiceIndex); });
      host.appendChild(button);
    });
  }

  function ask() {
    questionStamp += 1;
    hideSheet();
    var done = DuelBank.winner(hp, index, round.length);
    if (done !== null) {
      showEnd(done);
      return;
    }
    var q = round[index];
    race = { answer: q.answer, hp: hp.slice(), answered: [false, false], closed: false };
    endPanel.hidden = true;
    endActions.hidden = true;
    boards.hidden = false;
    document.getElementById("duel-question").hidden = false;
    document.getElementById("duel-progress").textContent = "第 " + (index + 1) + " 題，共 " + round.length + " 題";
    document.getElementById("duel-stem").textContent = q.stem;
    document.getElementById("duel-note").textContent = "左邊是玩家一，右邊是玩家二。先按先計分。答錯後，另一位仍可作答。";
    showCup(q.cup);
    fillBoard(0, q);
    fillBoard(1, q);
    showRace();
  }

  function playAfterPopup(stamp, side, foe, correct, damaged, finished) {
    var token = blowToken;
    window.setTimeout(function () {
      if (stamp !== questionStamp || token !== blowToken) return;
      if (sheet && !sheet.hidden) return;
      if (correct) {
        pose(side, "attack");
        if (damaged) {
          pose(foe, "hit");
          floatText(foe, hp[foe] <= 0 ? "擊破" : "-1", "skill-hit");
          burst(foe);
          shake(hp[foe] <= 0);
        }
        castSkill("探險衝擊");
      } else {
        pose(side, "hit");
        floatText(side, hp[side] <= 0 ? "倒地" : "-1", "hurt");
        burst(side);
        shake(false);
      }
      flashScene();
      if (window.Sfx) {
        if (correct) {
          window.Sfx.ok();
          if (window.Sfx.attack) window.Sfx.attack();
        } else {
          window.Sfx.bad();
          if (window.Sfx.hit) window.Sfx.hit();
        }
      }
      window.setTimeout(function () {
        if (stamp !== questionStamp) return;
        if (!finished) return;
        index += 1;
        var matchResult = DuelBank.winner(hp, index, round.length);
        if (matchResult === null) ask();
        else showEnd(matchResult);
      }, RESULT_MS);
    }, 50);
  }

  function answer(side, choiceIndex) {
    if (!race) return;
    var result = DuelBank.score(race, side, choiceIndex);
    if (!result.accepted) return;
    if (window.Sfx && window.Sfx.tap) window.Sfx.tap();
    race = result.state;
    hp = result.state.hp.slice();
    lockBoard(side, choiceIndex, result.correct);
    if (result.finished) {
      var foeHost = document.getElementById("choices-" + result.foe);
      if (foeHost) {
        foeHost.querySelectorAll("button").forEach(function (button) { button.disabled = true; });
      }
    }
    renderHp();
    showRace();
    var stamp = questionStamp;
    var finished = result.finished;
    var correct = result.correct;
    var damaged = result.damaged;
    var foe = result.foe;
    var q = round[index];
    if (!finished) {
      document.getElementById("duel-note").textContent = playerName(foe) + " 仍可作答。";
      playAfterPopup(stamp, side, foe, correct, damaged, false);
      return;
    }
    blowToken += 1;
    clearFx();
    index += 1;
    var matchResult = DuelBank.winner(hp, index, round.length);
    index -= 1;
    var kicker = correct ? "答對了" : "答錯了";
    var title = matchResult === null ? "這一題結束" : outcomeText(matchResult);
    showSheet(kicker, title, q.explain, "繼續", function () {
      hideSheet();
      playAfterPopup(stamp, side, foe, correct, damaged, true);
    });
  }

  function startMatch() {
    round = DuelBank.deal();
    hp = [HP_MAX, HP_MAX];
    index = 0;
    race = null;
    setup.hidden = true;
    setupDock.hidden = true;
    match.hidden = false;
    boards.hidden = false;
    endActions.hidden = true;
    setSprite(0, "idle");
    setSprite(1, "idle");
    renderLabels();
    renderHp();
    ask();
  }

  function paintSetup() {
    document.querySelectorAll("[data-setup-hero]").forEach(function (button) {
      var side = Number(button.getAttribute("data-setup-side"));
      button.classList.toggle("is-selected", button.getAttribute("data-setup-hero") === heroes[side]);
    });
    setupNext.disabled = !(heroes[0] && heroes[1]);
    setupNext.textContent = "開始對戰";
    renderLabels();
    if (heroes[0]) setSprite(0, "idle");
    if (heroes[1]) setSprite(1, "idle");
  }

  document.querySelectorAll("[data-setup-hero]").forEach(function (button) {
    button.addEventListener("click", function () {
      heroes[Number(button.getAttribute("data-setup-side"))] = button.getAttribute("data-setup-hero");
      paintSetup();
    });
  });

  setupNext.addEventListener("click", function () {
    if (!heroes[0] || !heroes[1]) return;
    startMatch();
  });

  document.getElementById("rematch").addEventListener("click", function () {
    if (!heroes[0] || !heroes[1]) return;
    startMatch();
  });

  if (window.Sfx && window.Sfx.init) window.Sfx.init();
  paintSetup();
  renderHp();
})();
