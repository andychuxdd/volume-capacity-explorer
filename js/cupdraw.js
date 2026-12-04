(function (root) {
  "use strict";

  function clipY(geom, y) {
    return Math.max(geom.innerTop, Math.min(geom.innerBottom, y));
  }

  function drawCup2D(ctx, geom, state) {
    var top = geom.innerTop;
    var bottom = geom.innerBottom;
    ctx.clearRect(0, 0, state.cssW || ctx.canvas.width, state.cssH || ctx.canvas.height);
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(4, Math.min(7, (geom.topRight - geom.topLeft) * 0.035));
    ctx.strokeStyle = "#0E9AA7";
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(geom.topLeft, top);
    ctx.lineTo(geom.topRight, top);
    ctx.lineTo(geom.bottomRight, bottom);
    ctx.lineTo(geom.bottomLeft, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (state.water != null && !state.slant) {
      var wy = clipY(geom, geom.volumeToY(state.water));
      var inset = state.inset || 0;
      var l = geom.wallX(wy, "left");
      var r = geom.wallX(wy, "right");
      var gap = (r - l) * inset;
      ctx.fillStyle = state.wrongFill ? "rgba(232, 93, 76, 0.45)" : "#5EC8D8";
      ctx.beginPath();
      ctx.moveTo(l + gap, wy);
      ctx.lineTo(r, wy);
      ctx.lineTo(geom.bottomRight, bottom);
      ctx.lineTo(geom.bottomLeft + gap, bottom);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = state.wrongFill ? "#E85D4C" : "#0B6E78";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(l + gap, wy);
      ctx.lineTo(r, wy);
      ctx.stroke();
    }

    if (state.slant) {
      var yL = clipY(geom, state.slant.yLeft);
      var yR = clipY(geom, state.slant.yRight);
      ctx.fillStyle = "#5EC8D8";
      ctx.beginPath();
      ctx.moveTo(geom.wallX(yL, "left"), yL);
      ctx.lineTo(geom.wallX(yR, "right"), yR);
      ctx.lineTo(geom.bottomRight, bottom);
      ctx.lineTo(geom.bottomLeft, bottom);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#E85D4C";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(geom.wallX(yL, "left"), yL);
      ctx.lineTo(geom.wallX(yR, "right"), yR);
      ctx.stroke();
    }

    if (state.ghostY != null) {
      var gy = clipY(geom, state.ghostY);
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = "#0E9AA7";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(geom.wallX(gy, "left"), gy);
      ctx.lineTo(geom.wallX(gy, "right"), gy);
      ctx.stroke();
      ctx.restore();
    }

    if (state.stroke) {
      var sy = clipY(geom, state.stroke.y);
      var sl = geom.wallX(sy, "left");
      var sr = geom.wallX(sy, "right");
      var x1 = Math.max(sl, Math.min(sr, state.stroke.x1));
      var x2 = Math.max(sl, Math.min(sr, state.stroke.x2));
      ctx.strokeStyle = state.stroke.color || "#E85D4C";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x1, sy);
      ctx.lineTo(x2, sy);
      ctx.stroke();
    }

    if (state.livePoints && state.livePoints.length > 1) {
      ctx.strokeStyle = "#0E9AA7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(state.livePoints[0].x, state.livePoints[0].y);
      for (var i = 1; i < state.livePoints.length; i += 1) {
        ctx.lineTo(state.livePoints[i].x, state.livePoints[i].y);
      }
      ctx.stroke();
    }

    var fontSize = state.fontSize || 18;
    ctx.fillStyle = "#0E9AA7";
    ctx.strokeStyle = "#0E9AA7";
    ctx.font = "700 " + fontSize + "px \"Noto Sans TC\", sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 2;
    var ticks = geom.ticks;
    var span = bottom - top;
    var every = 1;
    while (every < ticks.length && (ticks.length / every) * (fontSize + 2) > span * 0.92) every += 1;
    for (var t = 0; t < ticks.length; t += 1) {
      if (ticks[t] === geom.min && geom.min === 0) continue;
      var y = geom.volumeToY(ticks[t]);
      var rx = geom.wallX(y, "right");
      var major = t % every === 0 || ticks[t] === geom.max;
      ctx.beginPath();
      ctx.moveTo(rx - (major ? 22 : 12), y);
      ctx.lineTo(rx - 3, y);
      ctx.stroke();
      if (!major) continue;
      var label = root.CapVol.scaleLabel(ticks[t]);
      if (ticks[t] === geom.max || ticks[t] === 100) label += " " + geom.unit;
      ctx.fillText(label, rx - 26, y);
    }

    if (state.splash && state.splashImage && state.splashImage.complete) {
      var sw = Math.min(140, (geom.topRight - geom.topLeft) * 0.7);
      var sh = sw * 0.55;
      ctx.drawImage(state.splashImage, (geom.topLeft + geom.topRight) / 2 - sw / 2, top - sh * 0.15, sw, sh);
    }
    ctx.restore();
  }

  function drawJudgement(ctx, cssW, cssH, challenge, kind) {
    var box = { x: cssW * 0.08, y: 8, w: cssW * 0.84, h: cssH - 12 };
    var geom = root.CapVol.cupMetrics(box, {
      min: challenge.min,
      max: challenge.max,
      step: challenge.step,
      unit: challenge.unit,
      trapezoid: false,
    });
    var state = { cssW: cssW, cssH: cssH, fontSize: cssH < 220 ? 13 : 16 };
    var targetY = geom.volumeToY(challenge.target);
    if (kind === "correct") state.water = challenge.target;
    else if (kind === "floating") {
      var l = geom.wallX(targetY, "left");
      var r = geom.wallX(targetY, "right");
      var span = r - l;
      state.stroke = { x1: l + span * 0.28, x2: r - span * 0.28, y: targetY, color: "#163A45" };
    } else if (kind === "slant") {
      state.slant = {
        yLeft: geom.volumeToY(Math.min(challenge.max, challenge.target + challenge.step * 0.7)),
        yRight: geom.volumeToY(Math.max(challenge.min, challenge.target - challenge.step * 0.7)),
      };
    } else if (kind === "gap") {
      state.water = challenge.target;
      state.inset = 0.22;
    }
    drawCup2D(ctx, geom, state);
    return geom;
  }

  root.CupDraw = {
    drawCup2D: drawCup2D,
    drawJudgement: drawJudgement,
  };
})(typeof window !== "undefined" ? window : globalThis);
