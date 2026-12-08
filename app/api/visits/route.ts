import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { categories, validSelections } from "@/lib/story-data.mjs";
import {
  getSupabaseServerClient,
  SupabaseConfigurationError,
} from "@/lib/supabase-server";

type GeminiGenerateContentResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

type VisitRow = {
  id: string;
  code: string;
  creation_key: string;
  selections: Record<string, string>;
  revision: number;
  visitor_name: string;
  hanakotaba: string;
  flowers: string;
  created_at: string;
};

class SupabaseOperationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseOperationError";
  }
}

function toVisit(row: VisitRow) {
  return {
    id: row.id,
    code: row.code,
    creationKey: row.creation_key,
    selections: row.selections,
    visitorName: row.visitor_name,
    hanakotaba: row.hanakotaba,
    flowers: row.flowers,
    revision: row.revision,
    createdAt: row.created_at,
  };
}

function generateVisitorCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 12; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const fallbackMotives: Record<string, string> = {
  inquiry: "未知をひらく",
  expression: "想いを彩る",
  emotion: "心を揺らす",
  empathy: "気持ちに寄り添う",
  creation: "未来をかたどる",
  contribution: "誰かを支える",
  aspiration: "憧れを追う",
};

const fallbackInterests: Record<string, string> = {
  people: "まなざしの",
  aesthetics: "美意識の",
  technology: "知性の",
  story: "物語の",
  future: "希望の",
};

const fallbackQualities: Record<string, string> = {
  ideas: "しなやかな挑戦",
  insight: "柔らかな調和",
  design: "揺るがぬ誠実",
  expression: "静かな継続",
  realization: "温かな共感",
  refinement: "凛とした先導",
};

function generateFallbackHanakotoba(selections: Record<string, string>): string {
  const motive = fallbackMotives[selections.motivation] ?? "あなたらしく咲く";
  const interest = fallbackInterests[selections.interest] ?? "静かな";
  const quality = fallbackQualities[selections.quality] ?? "ひとひらの花";
  return `${motive}${interest}${quality}`;
}

async function generateHanakotoba(selections: Record<string, string>): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is missing; using local hanakotoba fallback.");
    return generateFallbackHanakotoba(selections);
  }

  const profile = categories
    .map(({ id, label, choices }) => {
      const selectedChoice = choices.find(([key]) => key === selections[id]);
      if (!selectedChoice) {
        return `${label}: ${selections[id] ?? ""}`;
      }
      return `${label}: ${selectedChoice[1]}`;
    })
    .join("\n");

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [
              {
                text: "あなたは日本語の詩人です。診断プロフィールから、その人らしさを表す短い花言葉風のフレーズを作ってください。",
              },
            ],
          },
          contents: [
            {
              parts: [
                {
                  text: `次の診断プロフィールをもとに、12〜24文字程度の日本語のフレーズを1つだけ作ってください。説明、前置き、引用符は付けないでください。\n\n${profile}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 80,
            thinkingConfig: { thinkingLevel: "low" },
          },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!response.ok) {
      console.warn(`Gemini request failed with status ${response.status}; using local hanakotoba fallback.`);
      return generateFallbackHanakotoba(selections);
    }

    const data: GeminiGenerateContentResponse = await response.json();
    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim()
      .replace(/^["「『]|["」』]$/g, "")
      .trim();

    if (!text) {
      console.warn("Gemini returned an empty phrase; using local hanakotoba fallback.");
      return generateFallbackHanakotoba(selections);
    }

    return text;
  } catch (error) {
    console.warn("Gemini request failed; using local hanakotoba fallback.", error);
    return generateFallbackHanakotoba(selections);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { selections, name, requestKey } = body;

    // Validate inputs
    if (!validSelections(selections)) {
      return NextResponse.json(
        { error: "Invalid selections" },
        { status: 400 }
      );
    }

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    if (!requestKey || typeof requestKey !== "string") {
      return NextResponse.json(
        { error: "Request key is required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const { data: existingVisit, error: lookupError } = await supabase
      .from("visitor_ID")
      .select("*")
      .eq("creation_key", requestKey)
      .maybeSingle();

    if (lookupError) {
      console.error("Supabase idempotency lookup failed:", lookupError.message);
      throw new SupabaseOperationError("Could not check for an existing visitor.");
    }

    if (existingVisit) {
      return NextResponse.json({ visit: toVisit(existingVisit) }, { status: 200 });
    }

    // Create new visit
    const id = randomUUID();
    const code = generateVisitorCode();
    const hanakotaba = await generateHanakotoba(selections);
    const flowers = selections.motivation + ", " + selections.interest;

    const { data: insertedVisit, error: insertError } = await supabase
      .from("visitor_ID")
      .insert({
        id,
        code,
        creation_key: requestKey,
        selections,
        visitor_name: name.trim(),
        hanakotaba,
        flowers,
        revision: 0,
      })
      .select("*")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        const { data: concurrentVisit, error: retryLookupError } = await supabase
          .from("visitor_ID")
          .select("*")
          .eq("creation_key", requestKey)
          .maybeSingle();

        if (!retryLookupError && concurrentVisit) {
          return NextResponse.json({ visit: toVisit(concurrentVisit) }, { status: 200 });
        }
        if (retryLookupError) {
          console.error("Supabase duplicate visitor lookup failed:", retryLookupError.message);
        }
      }

      console.error("Supabase visitor insert failed:", insertError.message);
      throw new SupabaseOperationError("Could not save the visitor.");
    }

    return NextResponse.json({ visit: toVisit(insertedVisit) }, { status: 200 });
  } catch (error) {
    console.error("Error creating visit:", error);
    if (error instanceof SupabaseConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    if (error instanceof SupabaseOperationError) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { error: "Failed to create visitor ID" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.json(
      { error: "Code is required" },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data: visit, error } = await supabase
      .from("visitor_ID")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (error) {
      console.error("Supabase visitor lookup failed:", error.message);
      return NextResponse.json(
        { error: "Could not look up the visitor." },
        { status: 500 }
      );
    }

    if (!visit) {
      return NextResponse.json(
        { error: "Visitor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ visit: toVisit(visit) }, { status: 200 });
  } catch (error) {
    console.error("Error reading visit:", error);
    if (error instanceof SupabaseConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Failed to read visitor ID" },
      { status: 500 }
    );
  }
}
