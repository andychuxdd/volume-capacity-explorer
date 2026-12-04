(function (root) {
  "use strict";

  function formatNum(value) {
    const rounded = Math.round(value * 1000) / 1000;
    if (Object.is(rounded, -0)) return "0";
    if (Number.isInteger(rounded)) return String(rounded);
    return String(rounded);
  }

  function nearly(a, b, step) {
    return Math.abs(a - b) <= Math.max(step * 0.51, 1e-6);
  }

  function snapVolume(value, min, max, step) {
    const steps = Math.round((value - min) / step);
    const snapped = min + steps * step;
    const clamped = Math.min(max, Math.max(min, snapped));
    return Math.round(clamped * 1000) / 1000;
  }

  function pourPrompt(q) {
    const verb = (q.dir === "up" ? "升高" : "下降") + (q.op === "by" ? "了" : "至");
    const action = q.dir === "up" ? "加入水後" : "倒去一些水後";
    return {
      before: q.container + "裡原有水 " + formatNum(q.start) + " " + q.unit + "。" + action + "，水位",
      keyword: verb,
      after: " " + formatNum(q.delta) + " " + q.unit + "。現在的水位是多少？",
    };
  }

  function pourAnswer(q) {
    if (q.op === "to") return q.delta;
    return q.dir === "up" ? q.start + q.delta : q.start - q.delta;
  }

  function pourTrap(q) {
    if (q.op === "by") return q.delta;
    return q.dir === "up" ? q.start + q.delta : q.start - q.delta;
  }

  function classifyPour(q, chosen) {
    const step = q.step;
    const answer = pourAnswer(q);
    const trap = pourTrap(q);
    if (nearly(chosen, answer, step)) return "correct";
    if (nearly(chosen, trap, step)) return "trap";
    if (nearly(chosen, q.start, step)) return "unchanged";
    return "other";
  }

  function pourFeedback(q, kind, chosen) {
    const unit = q.unit;
    const answer = pourAnswer(q);
    const verbBy = q.dir === "up" ? "升高了" : "下降了";
    const verbTo = q.dir === "up" ? "升高至" : "下降至";
    const sign = q.dir === "up" ? "+" : "−";
    if (kind === "correct") {
      if (q.op === "by") {
        return {
          ok: true,
          title: "太棒了！正確！",
          body: "「" + verbBy + "」是變化的數量。原來 " + formatNum(q.start) + " " + unit + " " + sign + " " + formatNum(q.delta) + " " + unit + "，現在的水位是 " + formatNum(answer) + " " + unit + "。",
        };
      }
      return {
        ok: true,
        title: "太棒了！正確！",
        body: "「" + verbTo + "」是變化後的水位。現在就是 " + formatNum(answer) + " " + unit + "，不用再和原來的水位相加或相減。",
      };
    }
    if (kind === "trap") {
      if (q.op === "by") {
        return {
          ok: false,
          title: "再想一想！錯誤",
          body: "你倒到了 " + formatNum(chosen) + " " + unit + "。這是把「" + verbBy + "」看成「" + verbTo + "」。" + formatNum(q.delta) + " " + unit + " 是變化的數量，不是最後的刻度。新水位 = " + formatNum(q.start) + " " + sign + " " + formatNum(q.delta) + " = " + formatNum(answer) + " " + unit + "。",
        };
      }
      return {
        ok: false,
        title: "再想一想！錯誤",
        body: "你倒到了 " + formatNum(chosen) + " " + unit + "。這是把「" + verbTo + "」看成要再" + (q.dir === "up" ? "加" : "減") + "一次。" + "「" + verbTo + " " + formatNum(q.delta) + " " + unit + "」表示水位變到 " + formatNum(answer) + " " + unit + "。",
      };
    }
    if (kind === "unchanged") {
      return {
        ok: false,
        title: "再想一想！錯誤",
        body: formatNum(q.start) + " " + unit + " 是原來的水位。題目說水位" + (q.dir === "up" ? "升高" : "下降") + "了，所以新水位會" + (q.dir === "up" ? "高" : "低") + "於原來的刻度。",
      };
    }
    if (q.op === "by") {
      return {
        ok: false,
        title: "再想一想！錯誤",
        body: "「" + verbBy + "」要" + (q.dir === "up" ? "加" : "減") + "變化的數量。新水位 = " + formatNum(q.start) + " " + sign + " " + formatNum(q.delta) + " = " + formatNum(answer) + " " + unit + "。",
      };
    }
    return {
      ok: false,
      title: "再想一想！錯誤",
      body: "「" + verbTo + "」的答案就是句子裡的刻度：" + formatNum(answer) + " " + unit + "。",
    };
  }

  function cupMetrics(box, spec) {
    const min = spec.min;
    const max = spec.max;
    const trapezoid = !!spec.trapezoid;
    const topInset = trapezoid ? box.w * 0.08 : box.w * 0.12;
    const bottomInset = trapezoid ? box.w * 0.2 : box.w * 0.12;
    const innerTop = box.y + box.h * 0.08;
    const innerBottom = box.y + box.h * 0.94;
    const topLeft = box.x + topInset;
    const topRight = box.x + box.w - topInset;
    const bottomLeft = box.x + bottomInset;
    const bottomRight = box.x + box.w - bottomInset;
    const span = innerBottom - innerTop;
    const scaleTop = innerTop + Math.max(22, span * 0.08);
    const scaleBottom = innerBottom - Math.max(22, span * 0.08);
    const scaleSpan = scaleBottom - scaleTop;

    function volumeToY(volume) {
      const t = (volume - min) / (max - min);
      return scaleBottom - t * scaleSpan;
    }

    function yToVolume(y) {
      const t = (scaleBottom - y) / scaleSpan;
      return min + t * (max - min);
    }

    function wallX(y, side) {
      const t = Math.max(0, Math.min(1, (y - innerTop) / span));
      if (side === "left") return topLeft + (bottomLeft - topLeft) * t;
      return topRight + (bottomRight - topRight) * t;
    }

    const ticks = [];
    const count = Math.round((max - min) / spec.step);
    for (let i = 0; i <= count; i += 1) {
      ticks.push(Math.round((min + i * spec.step) * 1000) / 1000);
    }
    const midY = (innerTop + innerBottom) / 2;
    const innerLeft = wallX(midY, "left");
    const innerRight = wallX(midY, "right");
    const cupW = innerRight - innerLeft;
    const tol = Math.max(16, Math.min(34, cupW * 0.12));
    return {
      box: box,
      trapezoid: trapezoid,
      innerLeft: innerLeft,
      innerRight: innerRight,
      innerTop: innerTop,
      innerBottom: innerBottom,
      topLeft: topLeft,
      topRight: topRight,
      bottomLeft: bottomLeft,
      bottomRight: bottomRight,
      min: min,
      max: max,
      step: spec.step,
      unit: spec.unit,
      ticks: ticks,
      tol: tol,
      volumeToY: volumeToY,
      yToVolume: yToVolume,
      wallX: wallX,
    };
  }

  function scaleLabel(volume) {
    return formatNum(volume);
  }

  function evaluateWaterLine(geom, points, target) {
    if (!points || points.length < 2) {
      return { ok: false, code: "short" };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let sumY = 0;
    for (let i = 0; i < points.length; i += 1) {
      const p = points[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      sumY += p.y;
    }
    const meanY = sumY / points.length;
    const spanX = maxX - minX;
    const spanY = maxY - minY;
    const cupW = geom.innerRight - geom.innerLeft;
    const cupH = geom.innerBottom - geom.innerTop;
    if (spanX < cupW * 0.2) {
      return { ok: false, code: "short", meanY: meanY, volume: geom.yToVolume(meanY) };
    }
    const leftWall = geom.wallX ? geom.wallX(meanY, "left") : geom.innerLeft;
    const rightWall = geom.wallX ? geom.wallX(meanY, "right") : geom.innerRight;
    const reachL = minX <= leftWall + geom.tol;
    const reachR = maxX >= rightWall - geom.tol;
    const startedAtEdge = reachL && reachR;
    const yInCup = meanY >= geom.innerTop - 4 && meanY <= geom.innerBottom + 4;
    const volume = geom.yToVolume(meanY);
    const levelOk = Math.abs(volume - target) <= geom.step * 0.28 + 1e-6;
    const slanted = spanY > Math.max(22, cupH * 0.1) && spanY > spanX * 0.28;
    let code = "ok";
    if (!yInCup) code = "outside";
    else if (!startedAtEdge) code = "floating";
    else if (slanted) code = "slant";
    else if (!levelOk) code = "level";
    return {
      ok: code === "ok",
      code: code,
      volume: volume,
      meanY: meanY,
      minX: minX,
      maxX: maxX,
      reachL: reachL,
      reachR: reachR,
      startedAtEdge: startedAtEdge,
      levelOk: levelOk,
      slanted: slanted,
    };
  }

  function geomStep(volume) {
    if (!isFinite(volume)) return "?";
    var rounded = Math.round(volume * 10) / 10;
    return formatNum(rounded);
  }

  function lineFeedback(result, target, unit) {
    const goal = formatNum(target) + " " + unit;
    if (result.code === "short") {
      return {
        ok: false,
        title: "再畫長一點",
        body: "請在杯內畫一條較長的水平線，由一邊內緣畫到另一邊內緣。",
      };
    }
    if (result.code === "outside") {
      return {
        ok: false,
        title: "再想一想！錯誤",
        body: "水位線只能畫在杯內。請對準刻度，由一邊內緣畫到另一邊內緣。",
        splash: true,
      };
    }
    if (result.code === "floating") {
      const oneSide = result.reachL !== result.reachR;
      return {
        ok: false,
        title: "再想一想！錯誤",
        body: oneSide
          ? "錯誤：線在杯內，但未接到另一邊杯緣。水位線要由一邊內緣畫到另一邊內緣。"
          : "錯誤：線在杯內但未接到杯緣。請由杯的內緣畫到另一邊內緣。",
        splash: true,
      };
    }
    if (result.code === "slant") {
      return {
        ok: false,
        title: "再想一想！錯誤",
        body: "錯誤：水面傾斜。側視圖的水面應是一條水平直線。",
        splash: true,
      };
    }
    if (result.code === "level") {
      var approx = geomStep(result.volume);
      return {
        ok: false,
        title: "再想一想！錯誤",
        body: "你已由杯緣畫到另一邊內緣。不過高度未對準 " + goal + "（約在 " + approx + " " + unit + "）。請對着杯內刻度再畫。",
        splash: false,
        wrongFill: true,
      };
    }
    return {
      ok: true,
      title: "太棒了！正確！",
      body: "正確：水位線由一邊內緣畫到另一邊，並對準 " + goal + "。水由杯底填到這條水平線。",
    };
  }

  function buildMaze(questionCount, mirror) {
    const cols = 11;
    const rows = 9;
    const grid = [];
    for (let y = 0; y < rows; y += 1) {
      const row = [];
      for (let x = 0; x < cols; x += 1) row.push("#");
      grid.push(row);
    }
    const path = [];
    let dir = mirror ? -1 : 1;
    for (let row = 1; row <= rows - 2; row += 2) {
      const from = 1;
      const to = cols - 2;
      const xs = [];
      if (dir === 1) {
        for (let x = from; x <= to; x += 1) xs.push(x);
      } else {
        for (let x = to; x >= from; x -= 1) xs.push(x);
      }
      for (let i = 0; i < xs.length; i += 1) {
        grid[row][xs[i]] = ".";
        path.push({ x: xs[i], y: row });
      }
      if (row + 2 <= rows - 2) {
        const cx = dir === 1 ? to : from;
        grid[row + 1][cx] = ".";
        path.push({ x: cx, y: row + 1 });
      }
      dir *= -1;
    }

    const gates = [];
    for (let i = 0; i < questionCount; i += 1) {
      let idx = Math.round(((i + 1) * path.length) / (questionCount + 1));
      idx = Math.max(1, Math.min(path.length - 2, idx));
      while (gates.some(function (g) { return g.idx === idx; }) && idx < path.length - 2) idx += 1;
      const cell = path[idx];
      grid[cell.y][cell.x] = String(i);
      gates.push({ idx: idx, x: cell.x, y: cell.y, id: i });
    }

    const start = path[0];
    const end = path[path.length - 1];
    grid[start.y][start.x] = "S";
    grid[end.y][end.x] = "X";

    for (let i = 4; i < path.length - 2; i += 6) {
      const cell = path[i];
      if (grid[cell.y][cell.x] === ".") grid[cell.y][cell.x] = "o";
    }

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 2; i < path.length - 2; i += 5) {
      const p = path[i];
      for (let d = 0; d < dirs.length; d += 1) {
        const x = p.x + dirs[d][0];
        const y = p.y + dirs[d][1];
        if (x <= 0 || y <= 0 || x >= cols - 1 || y >= rows - 1) continue;
        if (grid[y][x] !== "#") continue;
        let ok = true;
        for (let ny = y - 1; ny <= y + 1 && ok; ny += 1) {
          for (let nx = x - 1; nx <= x + 1; nx += 1) {
            if (nx === p.x && ny === p.y) continue;
            if (nx === x && ny === y) continue;
            if (grid[ny][nx] !== "#") ok = false;
          }
        }
        if (ok) {
          grid[y][x] = "o";
          break;
        }
      }
    }

    return {
      cols: cols,
      rows: rows,
      grid: grid.map(function (row) { return row.join(""); }),
      start: { x: start.x, y: start.y },
      exit: { x: end.x, y: end.y },
      gates: gates,
    };
  }

  function canReachExit(maze, openGates) {
    const rows = maze.grid.length;
    const cols = maze.grid[0].length;
    const open = {};
    (openGates || []).forEach(function (id) { open[String(id)] = true; });
    let sx = 0;
    let sy = 0;
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        if (maze.grid[y][x] === "S") {
          sx = x;
          sy = y;
        }
      }
    }
    const seen = {};
    const queue = [{ x: sx, y: sy }];
    seen[sx + "," + sy] = true;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length) {
      const cur = queue.shift();
      if (maze.grid[cur.y][cur.x] === "X") return true;
      for (let i = 0; i < dirs.length; i += 1) {
        const nx = cur.x + dirs[i][0];
        const ny = cur.y + dirs[i][1];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const key = nx + "," + ny;
        if (seen[key]) continue;
        const ch = maze.grid[ny][nx];
        if (ch === "#") continue;
        if (ch >= "0" && ch <= "9" && !open[ch]) continue;
        seen[key] = true;
        queue.push({ x: nx, y: ny });
      }
    }
    return false;
  }

  function starsForAttempt(attempt) {
    if (attempt <= 1) return 3;
    if (attempt === 2) return 2;
    return 1;
  }

  root.CapVol = {
    formatNum: formatNum,
    snapVolume: snapVolume,
    pourPrompt: pourPrompt,
    pourAnswer: pourAnswer,
    pourTrap: pourTrap,
    classifyPour: classifyPour,
    pourFeedback: pourFeedback,
    cupMetrics: cupMetrics,
    scaleLabel: scaleLabel,
    evaluateWaterLine: evaluateWaterLine,
    lineFeedback: lineFeedback,
    buildMaze: buildMaze,
    canReachExit: canReachExit,
    starsForAttempt: starsForAttempt,
  };
})(typeof window !== "undefined" ? window : globalThis);
