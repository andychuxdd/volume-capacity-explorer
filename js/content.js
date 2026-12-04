(function (root) {
  "use strict";

  const CV = root.CapVol;

  function choice(text, correct) {
    return { text: text, correct: !!correct };
  }

  const level1 = {
    id: "level1",
    title: "第一關　單位轉換",
    maxStars: 48,
    stages: [
      {
        title: "實驗房 1　立方厘米與毫升",
        fact: "1 cm³（立方厘米）= 1 mL（毫升）。數值不變，只是單位名稱不同。",
        questions: [
          {
            stem: "480 cm³ = ？",
            choices: [choice("48 mL", false), choice("480 mL", true), choice("4 800 mL", false), choice("4.8 mL", false)],
            explain: "1 cm³ = 1 mL，所以 480 cm³ = 480 mL。不要多乘或除 10。",
          },
          {
            stem: "1 250 mL = ？",
            choices: [choice("12.5 cm³", false), choice("125 cm³", false), choice("1 250 cm³", true), choice("12 500 cm³", false)],
            explain: "毫升和立方厘米一樣大。1 250 mL = 1 250 cm³。",
          },
          {
            stem: "1 cm³ = ？",
            choices: [choice("1 mL", true), choice("10 mL", false), choice("100 mL", false), choice("1 000 mL", false)],
            explain: "1 cm³ = 1 mL。這是容量和體積互相換算的基礎。",
          },
        ],
      },
      {
        title: "實驗房 2　升與立方厘米",
        fact: "1 L（升）= 1 000 cm³（立方厘米）。升化成立方厘米，要乘 1 000。",
        questions: [
          {
            stem: "2 L = ？",
            choices: [choice("20 cm³", false), choice("200 cm³", false), choice("2 000 cm³", true), choice("20 000 cm³", false)],
            explain: "1 L = 1 000 cm³，所以 2 L = 2 × 1 000 = 2 000 cm³。",
          },
          {
            stem: "5 L = ？",
            choices: [choice("50 cm³", false), choice("500 cm³", false), choice("5 000 cm³", true), choice("50 000 cm³", false)],
            explain: "5 L = 5 × 1 000 = 5 000 cm³。漏寫一個 0 是常見錯誤。",
          },
          {
            stem: "500 cm³ = ？",
            choices: [choice("0.5 L", true), choice("5 L", false), choice("50 L", false), choice("500 L", false)],
            explain: "立方厘米化成升，要除以 1 000。500 ÷ 1 000 = 0.5 L。",
          },
        ],
      },
      {
        title: "實驗房 3　立方厘米與升",
        fact: "把 cm³ 化成 L，除以 1 000；把 L 化成 cm³，乘 1 000。",
        questions: [
          {
            stem: "3 500 cm³ = ？",
            choices: [choice("0.35 L", false), choice("3.5 L", true), choice("35 L", false), choice("350 L", false)],
            explain: "3 500 ÷ 1 000 = 3.5，所以 3 500 cm³ = 3.5 L。",
          },
          {
            stem: "1.5 L = ？",
            choices: [choice("15 cm³", false), choice("150 cm³", false), choice("1 500 cm³", true), choice("15 000 cm³", false)],
            explain: "1.5 × 1 000 = 1 500，所以 1.5 L = 1 500 cm³。",
          },
          {
            stem: "250 cm³ = ？",
            choices: [choice("0.25 L", true), choice("2.5 L", false), choice("25 L", false), choice("250 L", false)],
            explain: "250 ÷ 1 000 = 0.25，所以 250 cm³ = 0.25 L。",
          },
        ],
      },
      {
        title: "實驗房 4　立方米與升",
        fact: "1 m³（立方米）= 1 000 L（升）。立方米化成升，乘 1 000。",
        questions: [
          {
            stem: "1 m³ = ？",
            choices: [choice("10 L", false), choice("100 L", false), choice("1 000 L", true), choice("10 000 L", false)],
            explain: "1 m³ = 1 000 L。不是 100，也不是 10 000。",
          },
          {
            stem: "4 m³ = ？",
            choices: [choice("40 L", false), choice("400 L", false), choice("4 000 L", true), choice("40 000 L", false)],
            explain: "4 × 1 000 = 4 000，所以 4 m³ = 4 000 L。",
          },
          {
            stem: "2 500 L = ？",
            choices: [choice("0.25 m³", false), choice("2.5 m³", true), choice("25 m³", false), choice("250 m³", false)],
            explain: "升化成立方米，要除以 1 000。2 500 ÷ 1 000 = 2.5 m³。",
          },
        ],
      },
      {
        title: "實驗房 5　混合換算",
        fact: "這一間把 cm³、mL、L 和 m³ 放在一起換算。1 cm³ = 1 mL，1 L = 1 000 cm³ = 1 000 mL，1 m³ = 1 000 L。",
        questions: [
          {
            stem: "960 cm³ = ？",
            choices: [choice("96 mL", false), choice("960 mL", true), choice("9 600 mL", false), choice("9.6 mL", false)],
            explain: "1 cm³ = 1 mL，所以 960 cm³ = 960 mL。",
          },
          {
            stem: "8 L = ？",
            choices: [choice("80 mL", false), choice("800 mL", false), choice("8 000 mL", true), choice("80 000 mL", false)],
            explain: "1 L = 1 000 cm³ = 1 000 mL，所以 8 L = 8 × 1 000 = 8 000 mL。",
          },
          {
            stem: "2 800 cm³ = ？",
            choices: [choice("0.28 L", false), choice("2.8 L", true), choice("28 L", false), choice("280 L", false)],
            explain: "2 800 ÷ 1 000 = 2.8，所以 2 800 cm³ = 2.8 L。",
          },
          {
            stem: "0.4 m³ = ？",
            choices: [choice("4 L", false), choice("40 L", false), choice("400 L", true), choice("4 000 L", false)],
            explain: "1 m³ = 1 000 L，所以 0.4 m³ = 0.4 × 1 000 = 400 L。",
          },
        ],
      },
    ],
  };

  function pour(spec) {
    const q = {
      container: spec.container,
      start: spec.start,
      unit: spec.unit,
      dir: spec.dir,
      op: spec.op,
      delta: spec.delta,
      min: spec.min,
      max: spec.max,
      step: spec.step,
    };
    q.answer = CV.pourAnswer(q);
    q.trap = CV.pourTrap(q);
    return q;
  }

  const level2 = {
    id: "level2",
    title: "第二關　文字題解題",
    maxStars: 30,
    questions: [
      pour({ container: "量筒", start: 200, unit: "mL", dir: "up", op: "by", delta: 300, min: 0, max: 800, step: 100 }),
      pour({ container: "量筒", start: 200, unit: "mL", dir: "up", op: "to", delta: 500, min: 0, max: 800, step: 100 }),
      pour({ container: "水箱", start: 800, unit: "mL", dir: "down", op: "by", delta: 200, min: 0, max: 1000, step: 100 }),
      pour({ container: "水箱", start: 800, unit: "mL", dir: "down", op: "to", delta: 200, min: 0, max: 1000, step: 100 }),
      pour({ container: "量杯", start: 250, unit: "mL", dir: "up", op: "by", delta: 200, min: 0, max: 800, step: 50 }),
      pour({ container: "水箱", start: 2, unit: "L", dir: "up", op: "by", delta: 3, min: 0, max: 8, step: 1 }),
      pour({ container: "水箱", start: 2, unit: "L", dir: "up", op: "to", delta: 6, min: 0, max: 10, step: 1 }),
      pour({ container: "水桶", start: 9, unit: "L", dir: "down", op: "by", delta: 4, min: 0, max: 10, step: 1 }),
      pour({ container: "水桶", start: 9, unit: "L", dir: "down", op: "to", delta: 4, min: 0, max: 10, step: 1 }),
      pour({ container: "燒杯", start: 300, unit: "cm³", dir: "up", op: "by", delta: 400, min: 0, max: 1000, step: 100 }),
    ],
  };

  const level3 = {
    id: "level3",
    title: "第三關　畫圖與判斷",
    maxStars: 36,
    challenges: [
      {
        prompt: "在量杯中畫出 350 mL 的水位線",
        unit: "mL",
        min: 0,
        max: 600,
        step: 100,
        target: 350,
        judgeLead: "哪一條水位線的畫法正確？",
        options: [
          { key: "A", kind: "correct" },
          { key: "B", kind: "floating" },
        ],
      },
      {
        prompt: "在量杯中畫出 200 mL 的水位線",
        unit: "mL",
        min: 0,
        max: 600,
        step: 100,
        target: 200,
        judgeLead: "哪一條水位線的畫法正確？",
        options: [
          { key: "A", kind: "floating" },
          { key: "B", kind: "correct" },
        ],
      },
      {
        prompt: "在量杯中畫出 1 L 的水位線",
        unit: "L",
        min: 0,
        max: 2,
        step: 0.5,
        target: 1,
        judgeLead: "哪一條水位線的畫法正確？",
        options: [
          { key: "A", kind: "slant" },
          { key: "B", kind: "correct" },
        ],
      },
      {
        prompt: "在量杯中畫出 400 mL 的水位線",
        unit: "mL",
        min: 0,
        max: 600,
        step: 100,
        target: 400,
        judgeLead: "哪一條水位線的畫法正確？",
        options: [
          { key: "A", kind: "correct" },
          { key: "B", kind: "gap" },
        ],
      },
      {
        prompt: "在量杯中畫出 2 L 的水位線",
        unit: "L",
        min: 0,
        max: 5,
        step: 1,
        target: 2,
        judgeLead: "哪一條水位線的畫法正確？",
        options: [
          { key: "A", kind: "gap" },
          { key: "B", kind: "correct" },
        ],
      },
      {
        prompt: "在量杯中畫出 500 mL 的水位線",
        unit: "mL",
        min: 0,
        max: 600,
        step: 100,
        target: 500,
        judgeLead: "哪一條水位線的畫法正確？",
        options: [
          { key: "A", kind: "correct" },
          { key: "B", kind: "slant" },
        ],
      },
    ],
  };

  root.Content = {
    level1: level1,
    level2: level2,
    level3: level3,
  };
})(typeof window !== "undefined" ? window : globalThis);
