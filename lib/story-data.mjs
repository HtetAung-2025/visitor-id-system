export const categories = [
  { 
    id: "motivation", 
    label: "原動力",
    choices: [
      ["inquiry", "探究"],
      ["expression", "表現"],
      ["emotion", "感動"],
      ["change", "変革"],
      ["empathy", "共感"],
      ["creation", "創造"],
      ["contribution", "貢献"],
      ["aspiration", "憧れ"]
    ]
  },
  { 
    id: "interest", 
    label: "興味・関心",
    choices: [
      ["people", "人・気持ち"],
      ["aesthetics", "形・美しさ"],
      ["technology", "仕組み・構造"],
      ["story", "背景・成り立ち"],
      ["future", "変化・可能性"]
    ]
  },
  { 
    id: "action", 
    label: "思考・行動パターン",
    choices: [
      ["intuitive", "直感"],
      ["analytical", "分析"],
      ["observant", "慎重"],
      ["dialogue", "相談"],
      ["structured", "計画"]
    ]
  },
  { 
    id: "quality", 
    label: "持ち味",
    choices: [
      ["ideas", "挑戦"],
      ["insight", "柔軟"],
      ["design", "誠実"],
      ["expression", "継続"],
      ["realization", "共感"],
      ["refinement", "先導"]
    ]
  }
];

export function validSelections(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  return Object.keys(input).length === categories.length &&
    categories.every(({ id, choices }) => choices.some(([key]) => key === input[id]));
}
