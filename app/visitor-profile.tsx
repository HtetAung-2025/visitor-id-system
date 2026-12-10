import type { ReactNode } from "react";
import { describeQuizResults } from "./id-quiz";
import { FLOWER_VIEWBOX, buildFlowerInnerSvg } from "./flower-svg";
import styles from "./page.module.css";

function ResultFlower({ picks }: { picks: Record<string, string> }) {
  return (
    <svg
      className={styles.resultFlower}
      viewBox={FLOWER_VIEWBOX}
      role="img"
      aria-label="花のイラスト"
      dangerouslySetInnerHTML={{ __html: buildFlowerInnerSvg(picks) }}
    />
  );
}

export function VisitorProfile({
  name,
  picks,
  hanakotoba,
  children,
}: {
  name: string;
  picks: Record<string, string>;
  hanakotoba: string;
  children?: ReactNode;
}) {
  const results = describeQuizResults(picks);
  const phrase = hanakotoba.match(/\[花言葉\]\s*([\s\S]*?)(?=\n\s*\[この花が表す人\]|$)/)?.[1]?.trim()
    || (!hanakotoba.includes("[") ? hanakotoba.trim() : "あなたらしい花");
  const personDescription = hanakotoba.match(/\[この花が表す人\]\s*([\s\S]*)/)?.[1]?.trim();

  return (
    <main className={styles.resultScreen}>
      <h1 className={styles.resultPageTitle}>{name}さんのID</h1>
      <div className={styles.resultLayout}>
        <div className={styles.flowerWrap}>
          <ResultFlower picks={picks} />
        </div>
        <section className={styles.resultContent} aria-label="診断結果">
          <p className={styles.eyebrow}>花言葉</p>
          <h2 className={styles.resultTitle}>{phrase}</h2>
          <p className={styles.resultDescription}>
            {personDescription || `${name}さんは、「${results[0].label}」を原動力に、「${results[1].label}」に興味を持つ人。`}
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
          {children}
        </section>
      </div>
    </main>
  );
}
