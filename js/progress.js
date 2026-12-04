(function (root) {
  "use strict";

  const KEY = "capvol-progress-v1";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (err) {
      return {};
    }
  }

  function blank() {
    return { stars: 0, done: false };
  }

  const Progress = {
    get: function () {
      const data = load();
      return {
        level1: Object.assign(blank(), data.level1),
        level2: Object.assign(blank(), data.level2),
        level3: Object.assign(blank(), data.level3),
      };
    },
    record: function (id, stars, done) {
      const data = load();
      const cur = Object.assign(blank(), data[id]);
      data[id] = {
        stars: Math.max(cur.stars, stars),
        done: cur.done || !!done,
      };
      localStorage.setItem(KEY, JSON.stringify(data));
      return data[id];
    },
    reset: function () {
      localStorage.removeItem(KEY);
    },
    summary: function (maxByLevel) {
      const all = this.get();
      const ids = ["level1", "level2", "level3"];
      let stars = 0;
      let maxStars = 0;
      let doneCount = 0;
      ids.forEach(function (id) {
        stars += all[id].stars;
        maxStars += maxByLevel[id] || 0;
        if (all[id].done) doneCount += 1;
      });
      return {
        stars: stars,
        maxStars: maxStars,
        doneCount: doneCount,
        rank: doneCount + 1,
        levels: all,
      };
    },
  };

  root.Progress = Progress;
})(typeof window !== "undefined" ? window : globalThis);
