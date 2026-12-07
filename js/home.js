(function () {
  "use strict";

  Sfx.init();
  var summary = Progress.summary({
    level1: Content.level1.maxStars,
    level2: Content.level2.maxStars,
    level3: Content.level3.maxStars,
  });
  document.getElementById("rank-label").textContent = "探險家 Lv." + summary.rank;
  var ratio = summary.maxStars ? Math.round((summary.stars / summary.maxStars) * 100) : 0;
  document.getElementById("rank-bar").style.width = ratio + "%";
  ["level1", "level2", "level3"].forEach(function (id) {
    var node = document.getElementById("stars-" + id);
    var max = Content[id].maxStars;
    node.textContent = "已得星星 " + summary.levels[id].stars + " / " + max;
  });

  function setNav(name) {
    document.querySelectorAll(".nav-btn").forEach(function (button) {
      var active = button.getAttribute("data-open") === name;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }

  document.querySelectorAll("[data-open]").forEach(function (button) {
    button.addEventListener("click", function () {
      var name = button.getAttribute("data-open");
      document.querySelectorAll("dialog[open]").forEach(function (dialog) { dialog.close(); });
      if (name === "home") {
        setNav("home");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setNav(name);
      document.getElementById(name).showModal();
    });
  });

  document.querySelectorAll("[data-close]").forEach(function (button) {
    button.addEventListener("click", function () {
      button.closest("dialog").close();
      setNav("home");
    });
  });

  document.querySelectorAll("dialog").forEach(function (dialog) {
    dialog.addEventListener("close", function () {
      if (!document.querySelector("dialog[open]")) setNav("home");
    });
  });

  var heroName = Hero.label();
  document.getElementById("hero-status").textContent = heroName
    ? "目前主角：" + heroName
    : "進入關卡前，請先選擇主角。";
  document.getElementById("change-hero").textContent = heroName ? "更換主角" : "選擇主角";
  if (!heroName) {
    document.querySelectorAll(".level-card a").forEach(function (link) {
      var file = link.getAttribute("href");
      if (file === "duel.html") return;
      if (file && /\.html$/.test(file)) link.href = "select.html?next=" + encodeURIComponent(file);
    });
  }

  document.getElementById("start").addEventListener("click", function () {
    if (!Hero.get()) {
      location.href = "select.html";
      return;
    }
    document.getElementById("levels").scrollIntoView({ behavior: "smooth", block: "start" });
    var first = document.querySelector(".level-card a");
    if (first) first.focus({ preventScroll: true });
  });

  document.getElementById("reset").addEventListener("click", function () {
    Progress.reset();
    window.location.reload();
  });
})();
