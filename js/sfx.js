(function (root) {
  "use strict";

  var KEY = "capvol-mute";
  var Sfx = {
    muted: false,
    ctx: null,
    bus: null,
    live: [],
    noiseBuf: null,
    init: function () {
      try {
        this.muted = root.localStorage && root.localStorage.getItem(KEY) === "1";
      } catch (err) {
        this.muted = false;
      }
      var self = this;
      document.querySelectorAll("[data-sound-toggle]").forEach(function (button) {
        if (button.dataset.bound === "1") return;
        button.dataset.bound = "1";
        button.addEventListener("click", function () { self.toggle(); });
      });
      this.syncButtons();
    },
    ensure: function () {
      if (!this.ctx) {
        var Ctx = root.AudioContext || root.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
        var comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 10;
        comp.ratio.value = 4;
        comp.attack.value = 0.003;
        comp.release.value = 0.1;
        this.bus = this.ctx.createGain();
        this.bus.gain.value = 0.95;
        this.bus.connect(comp);
        comp.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },
    unlock: function () {
      var ctx = this.ensure();
      if (!ctx) return;
      if (this.primed) return;
      this.primed = true;
      try {
        var buf = ctx.createBuffer(1, 1, ctx.sampleRate);
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.bus);
        src.start(0);
      } catch (err) {}
    },
    silence: function () {
      this.live.forEach(function (node) {
        try { if (node.stop) node.stop(); } catch (err) {}
        try { if (node.disconnect) node.disconnect(); } catch (err) {}
      });
      this.live = [];
    },
    keep: function (node, seconds) {
      this.live.push(node);
      var self = this;
      root.setTimeout(function () {
        var i = self.live.indexOf(node);
        if (i >= 0) self.live.splice(i, 1);
      }, Math.ceil(seconds * 1000) + 60);
    },
    noise: function (ctx) {
      if (this.noiseBuf) return this.noiseBuf;
      var len = Math.floor(ctx.sampleRate * 0.35);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      return buf;
    },
    env: function (peak, dur, delay) {
      if (this.muted) return null;
      var ctx = this.ensure();
      if (!ctx) return null;
      var gain = ctx.createGain();
      var t = ctx.currentTime + (delay || 0);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, 0.03));
      gain.connect(this.bus);
      return { ctx: ctx, gain: gain, t: t };
    },
    osc: function (freq, dur, type, peak, delay) {
      var slot = this.env(peak, dur, delay);
      if (!slot) return;
      var osc = slot.ctx.createOscillator();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, slot.t);
      osc.connect(slot.gain);
      osc.start(slot.t);
      osc.stop(slot.t + dur + 0.03);
      this.keep(osc, (delay || 0) + dur + 0.05);
    },
    burst: function (dur, peak, delay, fromHz, toHz, filterType) {
      var slot = this.env(peak, dur, delay);
      if (!slot) return;
      var src = slot.ctx.createBufferSource();
      src.buffer = this.noise(slot.ctx);
      src.loop = false;
      var filter = slot.ctx.createBiquadFilter();
      filter.type = filterType || "bandpass";
      filter.frequency.setValueAtTime(fromHz, slot.t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(toHz, 40), slot.t + dur);
      src.connect(filter);
      filter.connect(slot.gain);
      src.start(slot.t);
      src.stop(slot.t + dur + 0.02);
      this.keep(src, (delay || 0) + dur + 0.05);
    },
    ok: function () {
      this.osc(660, 0.1, "sine", 0.34, 0);
      this.osc(880, 0.16, "sine", 0.3, 0.09);
      this.osc(1320, 0.12, "triangle", 0.08, 0.09);
    },
    bad: function () {
      var slot = this.env(0.28, 0.24, 0);
      if (slot) {
        var osc = slot.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(210, slot.t);
        osc.frequency.exponentialRampToValueAtTime(92, slot.t + 0.22);
        osc.connect(slot.gain);
        osc.start(slot.t);
        osc.stop(slot.t + 0.26);
        this.keep(osc, 0.3);
      }
      this.burst(0.12, 0.12, 0, 240, 90, "lowpass");
    },
    pop: function () {
      this.osc(720, 0.05, "sine", 0.16, 0);
    },
    tap: function () {
      this.osc(1280, 0.035, "sine", 0.1, 0);
    },
    attack: function () {
      this.burst(0.26, 0.22, 0, 320, 1600, "bandpass");
      var slot = this.env(0.22, 0.22, 0);
      if (!slot) return;
      var osc = slot.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, slot.t);
      osc.frequency.exponentialRampToValueAtTime(720, slot.t + 0.18);
      osc.connect(slot.gain);
      osc.start(slot.t);
      osc.stop(slot.t + 0.24);
      this.keep(osc, 0.3);
    },
    hit: function () {
      this.burst(0.2, 0.24, 0, 180, 70, "lowpass");
      var slot = this.env(0.26, 0.28, 0);
      if (!slot) return;
      var osc = slot.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, slot.t);
      osc.frequency.exponentialRampToValueAtTime(62, slot.t + 0.24);
      osc.connect(slot.gain);
      osc.start(slot.t);
      osc.stop(slot.t + 0.3);
      this.keep(osc, 0.36);
    },
    win: function () {
      var notes = [392, 494, 587, 784];
      for (var i = 0; i < notes.length; i += 1) {
        this.osc(notes[i], 0.18, "sine", 0.26, i * 0.13);
      }
    },
    lose: function () {
      this.osc(311, 0.18, "triangle", 0.2, 0);
      this.osc(233, 0.28, "triangle", 0.18, 0.16);
    },
    draw: function () {
      this.osc(466, 0.16, "sine", 0.18, 0);
      this.osc(440, 0.26, "sine", 0.16, 0.16);
    },
    toggle: function () {
      this.muted = !this.muted;
      try {
        if (root.localStorage) root.localStorage.setItem(KEY, this.muted ? "1" : "0");
      } catch (err) {}
      if (this.muted) this.silence();
      this.syncButtons();
      if (!this.muted) this.pop();
    },
    syncButtons: function () {
      var buttons = document.querySelectorAll("[data-sound-toggle]");
      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", Sfx.muted ? "true" : "false");
        var label = button.querySelector("[data-sound-label]");
        if (label) label.textContent = Sfx.muted ? "音效關" : "音效開";
      });
    },
  };

  function arm() {
    if (!root.addEventListener) return;
    function kick() { Sfx.unlock(); }
    root.addEventListener("pointerdown", kick, true);
    root.addEventListener("touchstart", kick, true);
    root.addEventListener("click", kick, true);
  }

  root.Sfx = Sfx;
  arm();
})(typeof window !== "undefined" ? window : globalThis);
