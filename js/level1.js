(function () {
  "use strict";

  var TILE = 64;
  var DOOR_W = 64;
  var DOOR_H = 80;
  var POSE_MS = 1500;
  var stages = Content.level1.stages;
  var stageIndex = 0;
  var maze = null;
  var cells = null;
  var px = 1;
  var py = 1;
  var moving = false;
  var locked = true;
  var openGates = {};
  var attempts = {};
  var awarded = {};
  var sessionStars = 0;
  var sceneApi = null;
  var game = null;

  var sheet = document.getElementById("sheet");
  var sheetKicker = document.getElementById("sheet-kicker");
  var sheetTitle = document.getElementById("sheet-title");
  var sheetBody = document.getElementById("sheet-body");
  var sheetChoices = document.getElementById("sheet-choices");
  var sheetActions = document.getElementById("sheet-actions");

  function stage() { return stages[stageIndex]; }

  function placeDoor(gate, cx, cy) {
    gate.setOrigin(0.5, 1);
    gate.setDisplaySize(DOOR_W, DOOR_H);
    gate.setPosition(cx, cy + TILE / 2);
    gate.setDepth(4);
  }

  function updateStars() {
    document.getElementById("star-count").textContent = String(sessionStars);
  }

  function renderDots() {
    var host = document.getElementById("gate-dots");
    var html = "";
    stage().questions.forEach(function (_, i) {
      var open = !!openGates[String(i)];
      html += "<p>" + (open ? "★" : "☆") + " 閘門 " + (i + 1) + (open ? " 已開啟" : " 未開啟") + "</p>";
    });
    host.innerHTML = html;
  }

  function hideSheet() {
    sheet.hidden = true;
    locked = false;
    sheetChoices.innerHTML = "";
    sheetActions.innerHTML = "";
  }

  function afterPopupClosed(done) {
    sheet.hidden = true;
    locked = true;
    sheetChoices.innerHTML = "";
    sheetActions.innerHTML = "";
    window.setTimeout(done, 50);
  }

  function showSheet(opts) {
    locked = true;
    sheet.hidden = false;
    sheetKicker.textContent = opts.kicker || "";
    sheetTitle.textContent = opts.title || "";
    sheetBody.textContent = opts.body || "";
    sheetChoices.innerHTML = "";
    sheetActions.innerHTML = "";
    (opts.choices || []).forEach(function (choice) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.textContent = choice.text;
      button.addEventListener("click", function () { opts.onChoice(choice); });
      sheetChoices.appendChild(button);
    });
    (opts.actions || []).forEach(function (action) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn " + (action.kind || "teal");
      button.textContent = action.label;
      button.addEventListener("click", action.onClick);
      sheetActions.appendChild(button);
    });
    var focusable = sheetChoices.querySelector("button") || sheetActions.querySelector("button");
    if (focusable) focusable.focus();
  }

  function allOpen() {
    return stage().questions.every(function (_, i) { return openGates[String(i)]; });
  }

  function openQuestion(id) {
    var q = stage().questions[id];
    showSheet({
      kicker: "閘門 " + (id + 1) + " / " + stage().questions.length,
      title: q.stem,
      body: "選出正確答案。答對才可以開門。",
      choices: q.choices,
      onChoice: function (choice) { handleAnswer(id, choice); },
    });
  }

  function handleAnswer(id, choice) {
    var key = stageIndex + "-" + id;
    attempts[key] = (attempts[key] || 0) + 1;
    var q = stage().questions[id];
    if (choice.correct) {
      if (!awarded[key]) {
        awarded[key] = CapVol.starsForAttempt(attempts[key]);
        sessionStars += awarded[key];
        updateStars();
        Progress.record("level1", sessionStars, false);
      }
      openGates[String(id)] = true;
      renderDots();
      var last = stageIndex === stages.length - 1;
      afterPopupClosed(function () {
        if (sceneApi) sceneApi.openGate(id);
        var blow = Battle.hitBoss();
        setTimeout(function () {
          if (blow.bossDead && last) Progress.record("level1", sessionStars, true);
          showSheet({
            kicker: blow.bossDead ? "勝利" : "太棒了！正確！",
            title: blow.bossDead ? "容量魔王退卻了！" : q.stem,
            body: q.explain,
            actions: blow.bossDead
              ? (last
                ? [
                    { label: "回主頁", kind: "teal", onClick: function () { window.location.href = "index.html"; } },
                    { label: "再玩一次", kind: "orange", onClick: function () { window.location.reload(); } },
                  ]
                : [{ label: "下一間實驗房", kind: "teal", onClick: nextStage }])
              : [{ label: "繼續開門", kind: "teal", onClick: hideSheet }],
          });
        }, POSE_MS);
      });
      return;
    }
    afterPopupClosed(function () {
      var hurt = Battle.hitPlayer();
      setTimeout(function () {
        if (hurt.playerDead) {
          if (window.Sfx && Sfx.lose) Sfx.lose();
          showSheet({
            kicker: "體力用盡",
            title: "再挑戰一次",
            body: "你的體力降到 0。這一間實驗房會重新開始。",
            actions: [{ label: "再試一次", kind: "orange", onClick: retryStage }],
          });
          return;
        }
        showSheet({
          kicker: "再想一想！錯誤",
          title: q.stem,
          body: attempts[key] === 1 ? stage().fact : q.explain,
          actions: [{ label: "再試一次", kind: "orange", onClick: function () { openQuestion(id); } }],
        });
      }, POSE_MS);
    });
  }

  function retryStage() {
    openGates = {};
    Battle.refillPlayer();
    Battle.resetBoss();
    bootStage();
  }

  function finishStage() {
    var last = stageIndex === stages.length - 1;
    if (last) Progress.record("level1", sessionStars, true);
    if (last && Sfx.win) Sfx.win();
    else Sfx.ok();
    showSheet({
      kicker: last ? "第一關完成" : "實驗房完成",
      title: "目前星星 " + sessionStars,
      body: last ? "五間實驗房都完成了。你已把 cm³、mL、L 和 m³ 放在一起換算。" : "這一間實驗房的閘門都打開了。",
      actions: last
        ? [
            { label: "回主頁", kind: "teal", onClick: function () { window.location.href = "index.html"; } },
            { label: "再玩一次", kind: "orange", onClick: function () { window.location.reload(); } },
          ]
        : [{ label: "下一間實驗房", kind: "teal", onClick: nextStage }],
    });
  }

  function nextStage() {
    stageIndex += 1;
    openGates = {};
    Battle.nextEncounter({
      bossMax: stages[stageIndex].questions.length,
      bossName: "容量魔王",
      bossSrc: "assets/battle/boss-level1-idle.png",
    });
    bootStage();
  }

  function tryStep(dx, dy) {
    if (locked || moving || !sceneApi) return;
    var nx = px + dx;
    var ny = py + dy;
    if (ny < 0 || nx < 0 || ny >= cells.length || nx >= cells[0].length) {
      bounce(dx, dy);
      return;
    }
    var ch = cells[ny][nx];
    if (ch === "#") {
      bounce(dx, dy);
      return;
    }
    if (ch >= "0" && ch <= "9" && !openGates[ch]) {
      bounce(dx, dy);
      openQuestion(Number(ch));
      return;
    }
    if (ch === "X" && !allOpen()) {
      bounce(dx, dy);
      showSheet({
        kicker: "出口未開",
        title: "先打開沿途的閘門",
        body: "答對單位轉換，橙色閘門才會打開。",
        actions: [{ label: "知道了", kind: "teal", onClick: hideSheet }],
      });
      return;
    }
    moving = true;
    var player = sceneApi.player;
    if (dx < 0) player.setFlipX(true);
    else if (dx > 0) player.setFlipX(false);
    sceneApi.tweens.add({
      targets: player,
      x: nx * TILE + TILE / 2,
      y: ny * TILE + TILE / 2,
      duration: 130,
      onComplete: function () {
        px = nx;
        py = ny;
        moving = false;
        if (ch === "o") {
          cells[ny][nx] = ".";
          var drop = sceneApi.drops[ny + "," + nx];
          if (drop) drop.destroy();
          Sfx.pop();
        }
        if (ch === "X") finishStage();
      },
    });
  }

  function bounce(dx, dy) {
    if (!sceneApi || moving) return;
    moving = true;
    var player = sceneApi.player;
    var ox = player.x;
    var oy = player.y;
    sceneApi.tweens.add({
      targets: player,
      x: ox + dx * 14,
      y: oy + dy * 14,
      duration: 70,
      yoyo: true,
      onComplete: function () {
        player.setPosition(ox, oy);
        moving = false;
      },
    });
  }

  function bootStage() {
    maze = CapVol.buildMaze(stage().questions.length, stageIndex);
    cells = maze.grid.map(function (row) { return row.split(""); });
    px = maze.start.x;
    py = maze.start.y;
    document.getElementById("stage-label").textContent = stage().title;
    document.getElementById("fact-title").textContent = stage().title;
    document.getElementById("fact-body").textContent = stage().fact;
    renderDots();
    if (game) game.scene.getScene("maze").scene.restart();
    showSheet({
      kicker: stage().title,
      title: "開始探索",
      body: stage().fact,
      actions: [{ label: "開始探索", kind: "teal", onClick: hideSheet }],
    });
  }

  class MazeScene extends Phaser.Scene {
    constructor() { super("maze"); }

    preload() {
      this.load.image("wall", "assets/tiles/wall-open-teal.png");
      this.load.image("floor", "assets/tiles/floor-teal-dots.png");
      this.load.image("gate", "assets/tiles/door-locked.png");
      this.load.image("gate-open", "assets/tiles/door-open.png");
      this.load.image("exit", "assets/tiles/icon-flag.png");
      this.load.image("droplet", "assets/tiles/icon-droplet.png");
      this.load.image("player", Hero.src());
    }

    create() {
      sceneApi = this;
      this.drops = {};
      this.gateSprites = {};
      var swipe = null;
      for (var y = 0; y < cells.length; y += 1) {
        for (var x = 0; x < cells[y].length; x += 1) {
          var ch = cells[y][x];
          var cx = x * TILE + TILE / 2;
          var cy = y * TILE + TILE / 2;
          if (ch === "#") {
            this.add.image(cx, cy, "wall").setDisplaySize(TILE, TILE);
          } else {
            this.add.image(cx, cy, "floor").setDisplaySize(TILE, TILE);
          }
          if (ch >= "0" && ch <= "9") {
            var gate = this.add.image(cx, cy, openGates[ch] ? "gate-open" : "gate");
            placeDoor(gate, cx, cy);
            this.gateSprites[ch] = gate;
          } else if (ch === "o") {
            var drop = this.add.image(cx, cy, "droplet").setDisplaySize(40, 40);
            this.drops[y + "," + x] = drop;
          } else if (ch === "X") {
            this.add.image(cx, cy, "exit").setDisplaySize(TILE - 8, TILE - 8);
          }
        }
      }
      this.player = this.add.image(px * TILE + TILE / 2, py * TILE + TILE / 2, "player");
      this.player.setDisplaySize(56, 56);
      this.player.setDepth(5);
      this.input.on("pointerdown", function (pointer) {
        swipe = { x: pointer.x, y: pointer.y };
      });
      this.input.on("pointerup", function (pointer) {
        if (!swipe) return;
        var dx = pointer.x - swipe.x;
        var dy = pointer.y - swipe.y;
        swipe = null;
        if (Math.hypot(dx, dy) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) tryStep(dx > 0 ? 1 : -1, 0);
        else tryStep(0, dy > 0 ? 1 : -1);
      });
    }

    openGate(id) {
      var sprite = this.gateSprites[String(id)];
      if (!sprite) return;
      sprite.setTexture("gate-open");
      sprite.setDisplaySize(DOOR_W, DOOR_H);
      this.tweens.add({
        targets: sprite,
        scaleX: sprite.scaleX * 1.08,
        scaleY: sprite.scaleY * 1.08,
        duration: 420,
        yoyo: true,
        hold: 280,
      });
    }
  }

  document.querySelectorAll(".dpad-btn").forEach(function (button) {
    button.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      var dir = button.getAttribute("data-dir");
      var map = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      tryStep(map[dir][0], map[dir][1]);
    });
  });

  document.addEventListener("keydown", function (event) {
    var map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (!map[event.key]) return;
    event.preventDefault();
    tryStep(map[event.key][0], map[event.key][1]);
  });

  document.fonts.ready.then(function () {
    Sfx.init();
    updateStars();
    Battle.start({
      playerMax: 6,
      bossMax: stages[0].questions.length,
      bossName: "容量魔王",
      bossSrc: "assets/battle/boss-level1-idle.png",
      playerSrc: Hero.src(),
    });
    bootStage();
    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: "maze-host",
      backgroundColor: "#e8f6fc",
      width: 11 * TILE,
      height: 9 * TILE,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: MazeScene,
      input: { activePointers: 2 },
    });
  });
})();
