"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { categories } from "@/lib/story-data.mjs";
import {
  quizCategories,
  quizQuestions,
  type QuizOption,
} from "./id-quiz";
import { VisitorProfile } from "./visitor-profile";
import styles from "./page.module.css";

const pendingKey = "kakushin:pending";
const visitorKey = "kakushin:visitor";

function FlowerRow() {
  return (
    <svg
      className={styles.flowerRow}
      viewBox="0 0 1080 390"
      preserveAspectRatio="xMidYMin meet"
      aria-hidden="true"
    >
      {[40, 285, 540, 795, 1040].map((center) => (
        <g key={center} transform={`translate(${center} 170)`} fill="#ccc" stroke="#080808" strokeWidth="8">
          <line y1="88" y2="205" stroke="#080808" strokeLinecap="round" />
          <path d="M0 205 C-18 162 -57 145 -89 143 C-96 183 -58 208 0 205Z" />
          <path d="M0 205 C18 162 57 145 89 143 C96 183 58 208 0 205Z" />
          <circle cy="-34" r="31" />
          <circle cx="32" cy="-17" r="31" />
          <circle cx="32" cy="17" r="31" />
          <circle cy="34" r="31" />
          <circle cx="-32" cy="17" r="31" />
          <circle cx="-32" cy="-17" r="31" />
          <circle r="20" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<"opening" | "name" | "question" | "review" | "qr">("opening");
  const [history, setHistory] = useState<{
    question: string;
    picks: Record<string, string>;
    answer?: { questionId: string; category: string; question: string; answer: string };
  }[]>([
    { question: "motivation-1", picks: {} },
  ]);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [saveFeedback, setSaveFeedback] = useState("");
  const [createdVisit, setCreatedVisit] = useState<any>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const count = Object.keys(picks).length;
  const current = history[history.length - 1];
  const question = quizQuestions[current.question];

  function updateName(value: string) {
    setCreatedVisit(null);
    setFeedback("");
    setName(value);
  }

  function answer(option: QuizOption) {
    const nextPicks = option.result
      ? { ...current.picks, [question.category]: option.result }
      : current.picks;

    setCreatedVisit(null);
    setFeedback("");

    const answered = {
      questionId: current.question,
      category: categories.find((item) => item.id === question.category)?.label ?? question.category,
      question: question.prompt,
      answer: option.label,
    };

    if (option.next) {
      setHistory((previous) => [
        ...previous.slice(0, -1),
        { ...current, picks: nextPicks, answer: answered },
        { question: option.next, picks: nextPicks },
      ]);
      return;
    }

    const nextCategory = quizCategories[quizCategories.indexOf(question.category) + 1];
    if (nextCategory) {
      setHistory((previous) => [
        ...previous.slice(0, -1),
        { ...current, picks: nextPicks, answer: answered },
        { question: `${nextCategory}-1`, picks: nextPicks },
      ]);
    } else {
      setHistory((previous) => [
        ...previous.slice(0, -1),
        { ...current, picks: nextPicks, answer: answered },
      ]);
      setPicks(nextPicks);
      setScreen("review");
      void prepare(nextPicks, [...history.slice(0, -1), { ...current, picks: nextPicks, answer: answered }]);
    }
  }

  function back() {
    setFeedback("");
    if (screen === "review") {
      setScreen("question");
    } else if (history.length > 1) {
      setHistory((previous) => previous.slice(0, -1));
    } else if (screen === "question") {
      setScreen("name");
    } else {
      setScreen("opening");
    }
  }

  async function prepare(
    selections: Record<string, string>,
    answerHistory = history,
  ) {
    if (busy || !name.trim()) return;
    setBusy(true);
    setFeedback("");

    try {
      const requestKey = crypto.randomUUID();
      const response = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selections,
          questionAnswers: answerHistory.flatMap((entry) => entry.answer ? [entry.answer] : []),
          name,
          requestKey,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "IDをつくれませんでした。");
      }

      setCreatedVisit(data.visit);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "IDをつくれませんでした。");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!createdVisit || busy) return;
    localStorage.setItem(visitorKey, createdVisit.code);
    localStorage.removeItem(pendingKey);
    setScreen("qr");
  }

  function saveQrCode() {
    const qrSvg = qrRef.current?.querySelector("svg");
    if (!qrSvg || !createdVisit?.code) {
      setSaveFeedback("QRコードを保存できませんでした。");
      return;
    }

    const svgBlob = new Blob([new XMLSerializer().serializeToString(qrSvg)], {
      type: "image/svg+xml;charset=utf-8",
    });
    const svgUrl = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(svgUrl);
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");

      if (!context) {
        setSaveFeedback("QRコードを保存できませんでした。");
        return;
      }

      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0);

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `visitor-ID-${createdVisit.code}.png`;
      link.click();
      setSaveFeedback("QRコードを保存しました。");
    };

    image.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      setSaveFeedback("QRコードを保存できませんでした。");
    };

    image.src = svgUrl;
  }

  if (screen === "opening") {
    return (
      <main className={styles.openingScreen}>
        <FlowerRow />
        <div className={styles.openingCopy}>
          <h1>[IDシステムタイトル]</h1>
          <p>
            いくつかの質問から、あなたらしい花ができあがります。
            <br />
            さて、どんな花が咲くでしょうか。
          </p>
          <button
            className={styles.primaryButton}
            type="button"
            onClick={() => setScreen("name")}
          >
            はじめる
          </button>
        </div>
      </main>
    );
  }

  if (screen === "name") {
    return (
      <main className={styles.nameScreen}>
        <form
          className={styles.nameForm}
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) setScreen("question");
          }}
        >
          <label htmlFor="visitor-name">お名前を教えてください</label>
          <input
            id="visitor-name"
            type="text"
            autoComplete="name"
            maxLength={16}
            placeholder="例: 電子太郎"
            value={name}
            onChange={(event) => updateName(event.currentTarget.value)}
            required
          />
          <button className={styles.primaryButton} type="submit" disabled={!name.trim()}>
            完了
          </button>
          <button className={styles.textButton} type="button" onClick={back}>
            ← 戻る
          </button>
        </form>
      </main>
    );
  }

  if (screen === "question") {
    const categoryIndex = quizCategories.indexOf(question.category);
    const progress = (categoryIndex + (current.question.endsWith("-1") ? 0.25 : 0.75)) * 25;

    return (
      <main className={styles.questionScreen}>
        <div className={styles.questionInner}>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-label="ID作成の進み具合"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
          <p className={styles.questionNumber}>{history.length}問目</p>
          <h1>{question.prompt}</h1>
          <div className={styles.optionList}>
            {question.options.map((option) => (
              <button
                key={option.label}
                type="button"
                className={styles.optionButton}
                onClick={() => answer(option)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button className={styles.textButton} type="button" onClick={back}>
            ← 戻る
          </button>
        </div>
      </main>
    );
  }

  if (screen === "qr") {
    const scanUrl = new URL(
      `/id/${encodeURIComponent(createdVisit.code)}`,
      window.location.origin
    ).toString();

    return (
      <main className={styles.qrScreen}>
        <h1>{name}さんのID</h1>
        <div ref={qrRef} className={styles.qrCodeContainer} aria-label="Visitor ID QRコード">
          <QRCodeSVG value={scanUrl} size={480} level="H" includeMargin />
        </div>
        <p>QRコードをカメラにかざしてください。</p>
        <p className={styles.visitorCode}>ID: {createdVisit?.code}</p>
        <button className={styles.textButton} type="button" onClick={() => setScreen("review")}>
          ← 結果に戻る
        </button>
        {saveFeedback && <p className={styles.saveFeedback} role="status">{saveFeedback}</p>}
        <button className={styles.saveButton} type="button" onClick={saveQrCode}>
          保存
        </button>
      </main>
    );
  }

  return (
    <VisitorProfile
      name={name}
      picks={picks}
      hanakotoba={createdVisit?.hanakotaba || (busy ? "花を咲かせています…" : "あなたらしい花")}
    >
      <form className={styles.resultActions} onSubmit={submit}>
        {feedback && <p className={styles.feedback} role="alert">{feedback}</p>}
        <button
          className={styles.qrAction}
          type="submit"
          disabled={count !== categories.length || !name.trim() || busy || !createdVisit}
        >
          <span>{busy ? "IDを作成しています" : "QRコードを表示する"}</span>
          <span className={styles.arrowCircle} aria-hidden="true">→</span>
        </button>
        {feedback && (
          <button
            className={styles.textButton}
            type="button"
            disabled={busy}
            onClick={() => void prepare(picks)}
          >
            IDをもう一度作る
          </button>
        )}
        <button className={styles.textButton} type="button" disabled={busy} onClick={back}>
          ← 回答に戻る
        </button>
      </form>
    </VisitorProfile>
  );
}
