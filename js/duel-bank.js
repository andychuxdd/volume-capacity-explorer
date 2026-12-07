(function (root) {
  "use strict";

  function q(id, stem, choices, answer, explain, cup) {
    var item = { id: id, stem: stem, choices: choices, answer: answer, explain: explain };
    if (cup) item.cup = cup;
    return item;
  }

  function cup(max, unit, water) {
    return { max: max, unit: unit, water: water };
  }

  var questions = [
    q("c1", "640 cm³ = ？", ["64 mL", "640 mL", "6 400 mL", "6.4 mL"], 1, "1 cm³ = 1 mL，所以 640 cm³ = 640 mL。"),
    q("c2", "1 800 mL = ？", ["18 cm³", "180 cm³", "1 800 cm³", "18 000 cm³"], 2, "毫升和立方厘米一樣大。1 800 mL = 1 800 cm³。"),
    q("c3", "6 L = ？", ["60 cm³", "600 cm³", "6 000 cm³", "60 000 cm³"], 2, "1 L = 1 000 cm³，所以 6 L = 6 × 1 000 = 6 000 cm³。"),
    q("c4", "2 500 cm³ = ？", ["0.25 L", "2.5 L", "25 L", "250 L"], 1, "立方厘米化成升要除以 1 000。2 500 ÷ 1 000 = 2.5 L。"),
    q("c5", "0.3 m³ = ？", ["3 L", "30 L", "300 L", "3 000 L"], 2, "1 m³ = 1 000 L，所以 0.3 m³ = 0.3 × 1 000 = 300 L。"),
    q("c6", "8 000 L = ？", ["0.8 m³", "8 m³", "80 m³", "800 m³"], 1, "升化成立方米要除以 1 000。8 000 ÷ 1 000 = 8 m³。"),
    q("c7", "12 L = ？", ["120 mL", "1 200 mL", "12 000 mL", "120 000 mL"], 2, "1 L = 1 000 mL，所以 12 L = 12 × 1 000 = 12 000 mL。"),
    q("c8", "75 cm³ = ？", ["7.5 mL", "75 mL", "750 mL", "7 500 mL"], 1, "1 cm³ = 1 mL，所以 75 cm³ = 75 mL。"),
    q("w1", "量筒裡原有水 300 mL。加入水後，水位升高了 200 mL。現在的水位是多少？", ["200 mL", "300 mL", "500 mL", "100 mL"], 2, "「升高了」是上升的數量。300 + 200 = 500，現在是 500 mL。", cup(800, "mL", 300)),
    q("w2", "量筒裡原有水 300 mL。加入水後，水位升高至 650 mL。現在的水位是多少？", ["350 mL", "650 mL", "950 mL", "300 mL"], 1, "「升高至」是變化後的刻度。現在就是 650 mL，不用再和原來的水位相加。", cup(1000, "mL", 300)),
    q("w3", "水箱裡原有水 1 000 mL。倒去一些水後，水位下降了 400 mL。現在的水位是多少？", ["400 mL", "600 mL", "1 400 mL", "1 000 mL"], 1, "「下降了」是減少的數量。1 000 − 400 = 600，現在是 600 mL。", cup(1200, "mL", 1000)),
    q("w4", "水箱裡原有水 1 000 mL。倒去一些水後，水位下降至 250 mL。現在的水位是多少？", ["250 mL", "750 mL", "1 250 mL", "400 mL"], 0, "「下降至」是變化後的刻度。現在就是 250 mL。", cup(1200, "mL", 1000)),
    q("w5", "水桶裡原有水 5 L。加入水後，水位升高了 3 L。現在的水位是多少？", ["2 L", "3 L", "8 L", "15 L"], 2, "「升高了」要相加。5 + 3 = 8，現在是 8 L。", cup(12, "L", 5)),
    q("w6", "水桶裡原有水 5 L。加入水後，水位升高至 9 L。現在的水位是多少？", ["4 L", "9 L", "14 L", "5 L"], 1, "「升高至」就是最後的刻度，現在是 9 L。", cup(12, "L", 5)),
    q("w7", "燒杯裡原有水 750 cm³。倒去一些水後，水位下降了 200 cm³。現在的水位是多少？", ["200 cm³", "550 cm³", "950 cm³", "750 cm³"], 1, "「下降了」要相減。750 − 200 = 550，現在是 550 cm³。", cup(1000, "cm³", 750)),
    q("w8", "量杯裡原有水 2 L。倒去一些水後，水位下降至 0.5 L。現在的水位是多少？", ["1.5 L", "2.5 L", "0.5 L", "0.25 L"], 2, "「下降至」就是最後的刻度，現在是 0.5 L。", cup(3, "L", 2)),
    q("j1", "哪一句是正確的？", ["1 cm³ = 10 mL", "1 cm³ = 1 mL", "1 cm³ = 1 L", "1 cm³ = 1 000 mL"], 1, "1 cm³ = 1 mL。這是容量和體積換算的基礎。"),
    q("j2", "哪一句是正確的？", ["1 m³ = 100 L", "1 m³ = 1 000 cm³", "1 m³ = 1 000 L", "1 m³ = 10 000 L"], 2, "1 m³ = 1 000 L。不是 100 L，也不是 10 000 L。"),
    q("j3", "「升高了」表示甚麼？", ["變化後的水位", "原來的水位", "水位上升的數量", "杯子的總容量"], 2, "「了」是變化的數量；「至」才是變化後的水位。", cup(800, "mL", 300)),
    q("j4", "在量杯側視圖畫水位線，哪一種做法正確？", ["在杯的中央畫一小段斜線", "由一邊內緣畫一條水平線到另一邊內緣", "由杯口畫到杯底", "畫在杯壁的外面"], 1, "水位線是一條水平線，由杯壁內緣畫到另一邊內緣。水由杯底填到這條線。", cup(400, "mL", 200))
  ];

  function shuffle(list, rng) {
    var arr = list.slice();
    var random = rng || Math.random;
    for (var i = arr.length - 1; i > 0; i -= 1) {
      var j = Math.floor(random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function deal(rng) {
    return shuffle(questions, rng).slice(0, 5);
  }

  function score(state, side, choiceIndex) {
    if (state.closed || state.answered[side]) {
      return { accepted: false, state: state };
    }
    var foe = side === 0 ? 1 : 0;
    var next = {
      answer: state.answer,
      hp: state.hp.slice(),
      answered: state.answered.slice(),
      closed: false
    };
    var foeAlready = state.answered[foe];
    next.answered[side] = true;
    var correct = choiceIndex === state.answer;
    var damaged = false;
    if (correct) {
      if (!foeAlready) {
        next.hp[foe] = Math.max(0, next.hp[foe] - 1);
        damaged = true;
      }
      next.closed = true;
    } else {
      next.hp[side] = Math.max(0, next.hp[side] - 1);
      damaged = true;
      next.closed = next.hp[side] <= 0 || next.answered[foe];
    }
    return { accepted: true, correct: correct, foe: foe, damaged: damaged, finished: next.closed, state: next };
  }

  function winner(hp, played, total) {
    if (hp[0] <= 0 && hp[1] <= 0) return "draw";
    if (hp[0] <= 0) return 1;
    if (hp[1] <= 0) return 0;
    if (played >= total) {
      if (hp[0] > hp[1]) return 0;
      if (hp[1] > hp[0]) return 1;
      return "draw";
    }
    return null;
  }

  function sprite(hero, pose) {
    var name = pose === "attack" || pose === "hit" ? pose : "idle";
    var who = hero === "girl" ? "girl" : "boy";
    return "assets/battle/player-" + who + "-" + name + ".png";
  }

  function heroLabel(hero) {
    return hero === "girl" ? "女探險家（校服）" : "男探險家（校服）";
  }

  root.DuelBank = {
    questions: questions,
    deal: deal,
    score: score,
    winner: winner,
    sprite: sprite,
    heroLabel: heroLabel
  };
})(typeof window !== "undefined" ? window : globalThis);
