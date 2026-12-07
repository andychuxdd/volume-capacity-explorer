(function () {
  "use strict";

  var HP_MAX = 5;
  var EFFECT_MS = 1300;
  var RESULT_MS = 1500;
  var heroes = ["", ""];
  var hp = [HP_MAX, HP_MAX];
  var round = [];
  var index = 0;
  var locked = false;
  var setupStep = 0;

  var setup = document.getElementById("duel-setup");
  var setupDock = document.getElementById("setup-dock");
  var match = document.getElementById("duel-match");
  var actions = document.getElementById("duel-actions");
  var endActions = document.getElementById("duel-end-actions");
  var setupTitle = document.getElementById("setup-title");
  var setupNext = document.getElementById("setup-next");
  var choicesHost = document.getElementById("duel-choices");
  var nextBtn = document.getElementById("duel-next");
  var sheet = document.getElementById("sheet");
  var sheetKicker = document.getElementById("sheet-kicker");
  var sheetTitle = document.getElementById("sheet-title");
  var sheetBody = document.getElementById("sheet-body");
  var endPanel = document.getElementById("duel-end");

  function playerName(side) {
    return side === 0 ? "玩家一" : "玩家二";
  }

  function other(side) {
    return side === 0 ? 1 : 0;
  }

  function currentPlayer() {
    return index % 2;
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
      if (!node) return;
      var hero = heroes[side] ? DuelBank.heroLabel(heroes[side]) : "未選擇";
      node.textContent = playerName(side) + "　" + hero;
    });
  }

  function showTurn() {
    var side = currentPlayer();
    document.getElementById("p1-card").classList.toggle("is-turn", side === 0);
    document.getElementById("p2-card").classList.toggle("is-turn", side === 1);
    var banner = document.getElementById("battle-banner");
    if (banner) banner.textContent = playerName(side) + " 的回合";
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

  function outcome() {
    if (hp[0] <= 0 && hp[1] <= 0) return "draw";
    if (hp[0] <= 0) return 1;
    if (hp[1] <= 0) return 0;
    if (index >= round.length) {
      if (hp[0] > hp[1]) return 0;
      if (hp[1] > hp[0]) return 1;
      return "draw";
    }
    return null;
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
    choicesHost.hidden = true;
    endActions.hidden = false;
    document.getElementById("end-title").textContent = outcomeText(result);
    document.getElementById("end-body").textContent =
      "玩家一 " + hp[0] + " 點體力，玩家二 " + hp[1] + " 點體力。";
    locked = false;
  }

  function ask() {
    hideSheet();
    nextBtn.hidden = true;
    var done = outcome();
    if (done !== null) {
      showEnd(done);
      return;
    }
    var q = round[index];
    var side = currentPlayer();
    endPanel.hidden = true;
    endActions.hidden = true;
    document.getElementById("duel-question").hidden = false;
    choicesHost.hidden = false;
    document.getElementById("duel-progress").textContent = "第 " + (index + 1) + " 題，共 10 題";
    document.getElementById("duel-stem").textContent = q.stem;
    document.getElementById("duel-note").textContent = playerName(side) + " 請作答。答對會減少對方體力，答錯會減少自己的體力。";
    showTurn();
    choicesHost.innerHTML = "";
    q.choices.forEach(function (text, choiceIndex) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.textContent = text;
      button.addEventListener("click", function () { answer(choiceIndex); });
      choicesHost.appendChild(button);
    });
    locked = false;
  }

  function answer(choiceIndex) {
    if (locked) return;
    locked = true;
    var q = round[index];
    var side = currentPlayer();
    var foe = other(side);
    var correct = choiceIndex === q.answer;
    choicesHost.hidden = true;
    if (correct) {
      hp[foe] = Math.max(0, hp[foe] - 1);
    } else {
      hp[side] = Math.max(0, hp[side] - 1);
    }
    renderHp();
    window.setTimeout(function () {
      if (correct) {
        pose(side, "attack");
        pose(foe, "hit");
        castSkill("探險衝擊");
        floatText(foe, hp[foe] <= 0 ? "擊破" : "-1", "skill-hit");
        burst(foe);
        shake(hp[foe] <= 0);
      } else {
        pose(side, "hit");
        floatText(side, hp[side] <= 0 ? "倒地" : "-1", "hurt");
        burst(side);
        shake(false);
      }
      flashScene();
      if (window.Sfx) {
        if (correct) window.Sfx.ok();
        else window.Sfx.bad();
      }
      window.setTimeout(function () {
        index += 1;
        var result = outcome();
        var kicker = correct ? "答對了" : "答錯了";
        var title = result === null
          ? "下一題換 " + playerName(currentPlayer())
          : outcomeText(result);
        showSheet(kicker, title, q.explain, result === null ? "繼續" : "查看結果", function () {
          hideSheet();
          if (result === null) ask();
          else showEnd(result);
        });
      }, RESULT_MS);
    }, 50);
  }

  function startMatch() {
    round = DuelBank.deal();
    hp = [HP_MAX, HP_MAX];
    index = 0;
    setup.hidden = true;
    setupDock.hidden = true;
    match.hidden = false;
    actions.hidden = false;
    endActions.hidden = true;
    setSprite(0, "idle");
    setSprite(1, "idle");
    renderLabels();
    renderHp();
    ask();
  }

  function paintSetup() {
    var picking = setupStep === 0 ? 0 : 1;
    setupTitle.textContent = playerName(picking) + "：選擇校服探險家";
    document.querySelectorAll("[data-setup-hero]").forEach(function (button) {
      button.classList.toggle("is-selected", button.getAttribute("data-setup-hero") === heroes[picking]);
    });
    setupNext.disabled = !heroes[picking];
    setupNext.textContent = setupStep === 0 ? "確認，換玩家二" : "開始對戰";
    renderLabels();
    if (heroes[0]) setSprite(0, "idle");
    if (heroes[1]) setSprite(1, "idle");
  }

  document.querySelectorAll("[data-setup-hero]").forEach(function (button) {
    button.addEventListener("click", function () {
      heroes[setupStep] = button.getAttribute("data-setup-hero");
      paintSetup();
    });
  });

  setupNext.addEventListener("click", function () {
    if (!heroes[setupStep]) return;
    if (setupStep === 0) {
      setupStep = 1;
      paintSetup();
      return;
    }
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
