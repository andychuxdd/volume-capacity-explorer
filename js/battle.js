(function (root) {
  "use strict";

  var playerHp = 6;
  var playerMax = 6;
  var bossHp = 3;
  var bossMax = 3;
  var busy = false;
  var ended = false;
  var onRetry = null;
  var onVictory = null;
  var playerPoses = null;
  var bossPoses = null;
  var poseTimer = {};

  function el(id) { return document.getElementById(id); }

  function scene() {
    return document.querySelector(".battle-scene");
  }

  function render() {
    var pFill = el("player-hp-fill");
    var bFill = el("boss-hp-fill");
    if (!pFill) return;
    pFill.style.width = (playerMax ? (playerHp / playerMax) * 100 : 0) + "%";
    bFill.style.width = (bossMax ? (bossHp / bossMax) * 100 : 0) + "%";
    el("player-hp-text").textContent = playerHp + " / " + playerMax;
    el("boss-hp-text").textContent = bossHp + " / " + bossMax;
    var playerCard = pFill.closest(".hp-card");
    if (playerCard) playerCard.classList.toggle("low", playerMax > 0 && playerHp / playerMax <= 0.34);
    var bossCard = bFill.closest(".hp-card");
    if (bossCard) bossCard.classList.toggle("low", bossMax > 0 && bossHp / bossMax <= 0.34);
  }

  function shake(hard) {
    var node = scene();
    if (!node) return;
    node.classList.remove("shake", "shake-hard");
    void node.offsetWidth;
    node.classList.add(hard ? "shake-hard" : "shake");
    setTimeout(function () { node.classList.remove("shake", "shake-hard"); }, hard ? 1400 : 1200);
  }

  function flashScene() {
    var node = scene();
    if (!node) return;
    var veil = document.createElement("div");
    veil.className = "battle-flash";
    node.appendChild(veil);
    setTimeout(function () { veil.remove(); }, 900);
  }

  function spawnText(targetId, text, kind) {
    var node = scene();
    var fighter = el(targetId);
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
    var node = scene();
    if (!node) return;
    var pop = document.createElement("div");
    pop.className = "skill-pop";
    pop.textContent = name;
    node.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 1400);
  }

  function impact(targetId) {
    var node = scene();
    var fighter = el(targetId);
    if (!node || !fighter) return;
    var burst = document.createElement("div");
    burst.className = "hit-burst";
    var host = node.getBoundingClientRect();
    var rect = fighter.getBoundingClientRect();
    burst.style.left = (rect.left - host.left + rect.width * 0.5) + "px";
    burst.style.top = (rect.top - host.top + rect.height * 0.38) + "px";
    node.appendChild(burst);
    setTimeout(function () { burst.remove(); }, 1200);
  }

  function flash(id, className) {
    var node = el(id);
    if (!node) return;
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
    setTimeout(function () { node.classList.remove(className); }, 1300);
  }

  function shot(fromPlayer) {
    var orb = el("battle-shot");
    if (!orb) return;
    orb.hidden = false;
    orb.classList.remove("to-boss", "to-player");
    void orb.offsetWidth;
    orb.classList.add(fromPlayer ? "to-boss" : "to-player");
    setTimeout(function () { orb.hidden = true; }, 1100);
  }

  function say(text) {
    var banner = el("battle-banner");
    if (!banner) return;
    banner.textContent = text;
  }

  function posesFrom(src) {
    if (!src) return null;
    var stem = String(src).replace(/-(idle|attack|hit)\.png$/, "");
    return {
      idle: stem + "-idle.png",
      attack: stem + "-attack.png",
      hit: stem + "-hit.png",
    };
  }

  function preloadSet(set) {
    if (!set) return;
    ["idle", "attack", "hit"].forEach(function (pose) {
      var img = new Image();
      img.src = set[pose];
    });
  }

  function showPose(id, set, pose) {
    var img = el(id);
    if (!img || !set) return;
    if (poseTimer[id]) {
      clearTimeout(poseTimer[id]);
      poseTimer[id] = 0;
    }
    var next = set[pose] || set.idle;
    img.dataset.pose = pose;
    if (img.getAttribute("src") !== next) img.src = next;
    if (pose === "idle") return;
    poseTimer[id] = setTimeout(function () {
      poseTimer[id] = 0;
      if (img.dataset.pose !== pose) return;
      img.dataset.pose = "idle";
      img.src = set.idle;
    }, 1300);
  }

  function rest() {
    showPose("battle-player", playerPoses, "idle");
    showPose("battle-boss", bossPoses, "idle");
  }

  function adopt(opts) {
    if (opts.playerSrc) {
      playerPoses = posesFrom(opts.playerSrc);
      preloadSet(playerPoses);
    }
    if (opts.bossSrc) {
      bossPoses = posesFrom(opts.bossSrc);
      preloadSet(bossPoses);
    }
    rest();
  }

  var Battle = {
    start: function (opts) {
      opts = opts || {};
      playerMax = opts.playerMax || 6;
      bossMax = opts.bossMax || 3;
      playerHp = playerMax;
      bossHp = bossMax;
      ended = false;
      onRetry = opts.onRetry || null;
      onVictory = opts.onVictory || null;
      if (opts.bossName && el("boss-name")) el("boss-name").textContent = opts.bossName;
      adopt(opts);
      say(opts.line || "答對便攻擊魔王");
      render();
    },
    nextEncounter: function (opts) {
      opts = opts || {};
      bossMax = opts.bossMax || bossMax;
      bossHp = bossMax;
      ended = false;
      if (opts.bossName && el("boss-name")) el("boss-name").textContent = opts.bossName;
      adopt(opts);
      say("新的魔王出現了");
      render();
    },
    refillPlayer: function () {
      playerHp = playerMax;
      ended = false;
      rest();
      render();
    },
    resetBoss: function () {
      bossHp = bossMax;
      ended = false;
      rest();
      render();
    },
    hitBoss: function () {
      if (ended || bossHp <= 0) return { bossDead: false, playerDead: false };
      bossHp -= 1;
      shot(true);
      showPose("battle-player", playerPoses, "attack");
      showPose("battle-boss", bossPoses, "hit");
      flash("battle-player", "lunge");
      flash("battle-boss", "hurt");
      castSkill("探險衝擊");
      impact("battle-boss");
      spawnText("battle-boss", bossHp <= 0 ? "擊破" : "-1", "skill-hit");
      shake(bossHp <= 0);
      flashScene();
      say(bossHp > 0 ? "攻擊成功" : "容量魔王退卻了");
      if (root.Sfx) {
        root.Sfx.ok();
        if (root.Sfx.attack) root.Sfx.attack();
      }
      render();
      var fill = el("boss-hp-fill");
      if (fill) {
        fill.classList.remove("hp-hit");
        void fill.offsetWidth;
        fill.classList.add("hp-hit");
      }
      if (bossHp <= 0) {
        ended = true;
        return { bossDead: true, playerDead: false };
      }
      return { bossDead: false, playerDead: false };
    },
    hitPlayer: function () {
      if (ended || playerHp <= 0) return { bossDead: false, playerDead: playerHp <= 0 };
      playerHp -= 1;
      shot(false);
      showPose("battle-boss", bossPoses, "attack");
      showPose("battle-player", playerPoses, "hit");
      flash("battle-boss", "lunge");
      flash("battle-player", "hurt");
      castSkill("容量反擊");
      impact("battle-player");
      spawnText("battle-player", "-1", "hurt");
      shake(playerHp <= 0);
      flashScene();
      say(playerHp > 0 ? "受到反擊" : "體力用盡");
      if (root.Sfx) {
        root.Sfx.bad();
        if (root.Sfx.hit) root.Sfx.hit();
      }
      render();
      var fill = el("player-hp-fill");
      if (fill) {
        fill.classList.remove("hp-hit");
        void fill.offsetWidth;
        fill.classList.add("hp-hit");
      }
      if (playerHp <= 0) {
        ended = true;
        return { bossDead: false, playerDead: true };
      }
      return { bossDead: false, playerDead: false };
    },
    isEnded: function () { return ended; },
  };

  root.Battle = Battle;
})(typeof window !== "undefined" ? window : globalThis);
