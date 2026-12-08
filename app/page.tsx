"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { categories } from "@/lib/story-data.mjs";
import {
  describeQuizResults,
  quizCategories,
  quizQuestions,
  type QuizOption,
} from "./id-quiz";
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

function ResultFlower() {
  return (
    <svg
      className={styles.resultFlower}
      viewBox="0 0 460 570"
      role="img"
      aria-label="花のイラスト"
    >
      <path d="M230 280 L230 560 L205 560 L205 280Z" fill="#17665f" />
      <path d="M210 480 C130 405 78 450 110 500 C136 542 185 550 223 520Z" fill="#2b9f99" />
      <path d="M230 400 C300 325 360 365 330 420 C306 460 260 470 225 445Z" fill="#2b9f99" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <ellipse
          key={angle}
          cx="230"
          cy="205"
          rx="39"
          ry="112"
          fill="#ffd5a1"
          transform={`rotate(${angle} 230 280)`}
        />
      ))}
      <circle cx="230" cy="280" r="43" fill="#00b6b2" />
    </svg>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<"opening" | "name" | "question" | "review" | "qr">("opening");
  const [history, setHistory] = useState<{ question: string; picks: Record<string, string> }[]>([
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

    if (option.next) {
      setHistory((previous) => [...previous, { question: option.next, picks: nextPicks }]);
      return;
    }

    const nextCategory = quizCategories[quizCategories.indexOf(question.category) + 1];
    if (nextCategory) {
      setHistory((previous) => [...previous, { question: `${nextCategory}-1`, picks: nextPicks }]);
    } else {
      setPicks(nextPicks);
      setScreen("review");
      void prepare(nextPicks);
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

  async function prepare(selections: Record<string, string>) {
    if (busy || !name.trim()) return;
    setBusy(true);
    setFeedback("");

    try {
      const requestKey = crypto.randomUUID();
      const response = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selections, name, requestKey }),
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
    return (
      <main className={styles.qrScreen}>
        <h1>{name}さんのID</h1>
        <div ref={qrRef} className={styles.qrCodeContainer} aria-label="Visitor ID QRコード">
          <QRCodeSVG value={createdVisit.code} size={480} level="H" includeMargin />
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

  const results = describeQuizResults(picks);

  return (
    <main className={styles.resultScreen}>
      <h1 className={styles.resultPageTitle}>{name}さんのID</h1>
      <div className={styles.resultLayout}>
        <div className={styles.flowerWrap}>
          <ResultFlower />
        </div>
        <section className={styles.resultContent} aria-label="診断結果">
          <p className={styles.eyebrow}>花言葉</p>
          <h2 className={styles.resultTitle}>
            {createdVisit?.hanakotaba || (busy ? "花を咲かせています…" : "あなたらしい花")}
          </h2>
          <p className={styles.resultDescription}>
            {name}さんは、「{results[0].label}」を原動力に、「{results[1].label}」に興味を持つ人。
          </p>
          <dl className={styles.traitList}>
            {results.map((result) => (
              <div key={result.id} className={styles.traitRow}>
                <dt>{result.category}</dt>
                <span aria-hidden="true" />
                <dd>{result.label}</dd>
              </div>
            ))}
          </dl>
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
        </section>
      </div>
    </main>
  );
}
