(function (root) {
  "use strict";

  const KEY = "capvol-mute";
  const Sfx = {
    muted: false,
    ctx: null,
    init: function () {
      this.muted = localStorage.getItem(KEY) === "1";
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
        const Ctx = root.AudioContext || root.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },
    tone: function (freq, dur, type, gainValue) {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      gain.gain.value = gainValue || 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(gainValue || 0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    ok: function () {
      const self = this;
      this.tone(620, 0.08, "sine", 0.045);
      setTimeout(function () { self.tone(880, 0.12, "sine", 0.04); }, 90);
    },
    bad: function () {
      this.tone(196, 0.16, "triangle", 0.04);
    },
    pop: function () {
      this.tone(540, 0.05, "sine", 0.035);
    },
    toggle: function () {
      this.muted = !this.muted;
      localStorage.setItem(KEY, this.muted ? "1" : "0");
      this.syncButtons();
      if (!this.muted) this.pop();
    },
    syncButtons: function () {
      const buttons = document.querySelectorAll("[data-sound-toggle]");
      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", Sfx.muted ? "true" : "false");
        const label = button.querySelector("[data-sound-label]");
        if (label) label.textContent = Sfx.muted ? "音效關" : "音效開";
      });
    },
  };

  root.Sfx = Sfx;
})(typeof window !== "undefined" ? window : globalThis);
