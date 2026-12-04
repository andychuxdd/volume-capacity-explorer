(function (root) {
  "use strict";

  var KEY = "capvol-hero";
  var LEVELS = { "level1.html": true, "level2.html": true, "level3.html": true };

  function read() {
    try {
      var value = sessionStorage.getItem(KEY);
      return value === "girl" || value === "boy" ? value : "";
    } catch (err) {
      return "";
    }
  }

  var Hero = {
    get: read,
    set: function (id) {
      if (id !== "boy" && id !== "girl") return;
      sessionStorage.setItem(KEY, id);
    },
    label: function () {
      var id = read();
      if (id === "girl") return "女探險家（校服）";
      if (id === "boy") return "男探險家（校服）";
      return "";
    },
    src: function (pose) {
      var name = pose === "attack" || pose === "hit" ? pose : "idle";
      var who = read() === "girl" ? "player-girl" : "player-boy";
      return "assets/battle/" + who + "-" + name + ".png";
    },
    require: function () {
      if (read()) return;
      document.documentElement.classList.add("need-hero");
      var page = "index.html";
      try {
        page = (location.pathname.split("/").pop() || "index.html").split("?")[0];
      } catch (err) {
        page = "index.html";
      }
      if (!LEVELS[page]) page = "index.html";
      location.replace("select.html?next=" + encodeURIComponent(page));
    }
  };

  function paint() {
    var img = document.getElementById("battle-player");
    if (img && read()) img.src = Hero.src();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
  else paint();

  root.Hero = Hero;
})(window);
