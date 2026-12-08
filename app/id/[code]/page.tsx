"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { VisitorProfile } from "../../visitor-profile";
import styles from "../../page.module.css";

type Visitor = {
  code: string;
  visitorName: string;
  hanakotaba: string;
  selections: Record<string, string>;
};

export default function ScannedIdPage() {
  const { code } = useParams<{ code: string }>();
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadVisitor() {
      try {
        const response = await fetch(`/api/visits?code=${encodeURIComponent(code)}`, {
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "IDを読み込めませんでした。");
        }

        setVisitor(data.visit as Visitor);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError(loadError instanceof Error ? loadError.message : "IDを読み込めませんでした。");
      }
    }

    void loadVisitor();
    return () => controller.abort();
  }, [code]);

  if (visitor) {
    return (
      <VisitorProfile
        name={visitor.visitorName}
        picks={visitor.selections}
        hanakotoba={visitor.hanakotaba}
      />
    );
  }

  return (
    <main className={styles.resultScreen}>
      <p role={error ? "alert" : "status"}>{error || "IDを読み込んでいます…"}</p>
    </main>
  );
}
