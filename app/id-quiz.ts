import { categories } from "@/lib/story-data.mjs";

export type QuizCategory = "motivation" | "interest" | "action" | "quality";
export type QuizOption = { label: string } & ({ next: string; result?: never } | { result: string; next?: never });
export type QuizQuestion = { category: QuizCategory; prompt: string; options: QuizOption[] };

export const quizCategories: QuizCategory[] = ["motivation", "interest", "action", "quality"];
export const quizQuestions: Record<string, QuizQuestion> = {
  "motivation-1": {
    category: "motivation", prompt: "やる気のスイッチが入るのは、どんなとき？", options: [
      { label: "「あの人みたいになりたい！」", result: "aspiration" },
      { label: "「これ、気になる！」", next: "motivation-a" },
      { label: "「誰かを喜ばせたい！」", next: "motivation-b" }
    ]
  },
  "motivation-a": {
    category: "motivation", prompt: "ワクワクするのは、どんな瞬間？", options: [
      { label: "知らなかったことが、分かった瞬間", result: "inquiry" },
      { label: "自分の気持ちや好みを、思いきり出せた瞬間", result: "expression" },
      { label: "頭の中のアイデアが、形になった瞬間", result: "creation" }
    ]
  },
  "motivation-b": {
    category: "motivation", prompt: "誰かのためにやったとき、いちばん嬉しいのは？", options: [
      { label: "相手が思わず「お〜」と声を上げたとき", result: "emotion" },
      { label: "「それ、わかる！」と笑い合えたとき", result: "empathy" },
      { label: "「助かった、ありがとう」と言われたとき", result: "contribution" }
    ]
  },
  "interest-1": {
    category: "interest", prompt: "つい気になってしまうのは？", options: [
      { label: "友達や、周りの人たちのこと", result: "people" },
      { label: "ものの見た目", result: "aesthetics" },
      { label: "ものの中身や、成り立ち", next: "interest-a" }
    ]
  },
  "interest-a": {
    category: "interest", prompt: "どれが気になる？", options: [
      { label: "「これ、どうなってるんだろう？」", result: "technology" },
      { label: "「これ、どうやってできたんだろう？」", result: "story" },
      { label: "「これ、どうなっていくんだろう？」", result: "future" }
    ]
  },
  "interest-c": {
    category: "interest", prompt: "どれが気になる？", options: [
      { label: "「これ、どうなってるんだろう？」", result: "technology" },
      { label: "「これ、どうやってできたんだろう？」", result: "story" },
      { label: "「これ、どうなっていくんだろう？」", result: "future" }
    ]
  },
  "action-1": {
    category: "action", prompt: "新しいことを始めるとき、やりがちなのは？", options: [
      { label: "すぐに手を動かす", result: "intuitive" },
      { label: "誰かに意見を聞く", result: "dialogue" },
      { label: "ノートやメモを開く", next: "action-c" }
    ]
  },
  "action-c": {
    category: "action", prompt: "ノートに最初に書くのは？", options: [
      { label: "集めた情報や数字の一覧", result: "analytical" },
      { label: "頭の中の考え", result: "observant" },
      { label: "日付つきの予定表", result: "structured" }
    ]
  },
  "quality-1": {
    category: "quality", prompt: "友達に言われやすいのは？", options: [
      { label: "「行動力あるよね」", next: "quality-a" },
      { label: "「気が利くよね」", next: "quality-b" },
      { label: "「真面目だよね」", next: "quality-c" }
    ]
  },
  "quality-a": {
    category: "quality", prompt: "「行動力あるよね」と言われるのは？", options: [
      { label: "初めてのことに飛び込んだとき", result: "ideas" },
      { label: "先頭に立って、みんなを引っ張ったとき", result: "refinement" }
    ]
  },
  "quality-b": {
    category: "quality", prompt: "「気が利くよね」と言われるのは？", options: [
      { label: "急なお願いに、さっと動いたとき", result: "insight" },
      { label: "相手の様子に気づいて、声をかけたとき", result: "realization" }
    ]
  },
  "quality-c": {
    category: "quality", prompt: "「真面目だよね」と言われるのは？", options: [
      { label: "決めたことを最後までやり抜いたとき", result: "design" },
      { label: "ひとつのことを、長く続けているとき", result: "expression" }
    ]
  }
};

export function describeQuizResults(picks: Record<string, string>) {
  return quizCategories.map((id) => {
    const category = categories.find((item) => item.id === id);
    const choice = category?.choices.find(([key]) => key === picks[id]);
    const answer = Object.values(quizQuestions)
      .filter((question) => question.category === id)
      .flatMap((question) => question.options)
      .find((option) => option.result === picks[id]);
    if (!category || !choice || !answer) throw new Error(`Invalid quiz result for ${id}.`);
    return { id, category: category.label, label: choice[1], answer: answer.label };
  });
}
