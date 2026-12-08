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

class HanakotobaGenerationError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "HanakotobaGenerationError";
  }
}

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

async function generateHanakotoba(selections: Record<string, string>): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
  if (!apiKey) {
    throw new HanakotobaGenerationError(
      "GEMINI_API_KEY is missing. Add it to .env.local and restart the server.",
      503
    );
  }

  const profile = categories
    .map(({ id, label, choices }) => {
      const selectedChoice = choices.find(([key]) => key === selections[id]);
      if (!selectedChoice) {
        throw new Error(`Missing selected choice for ${id}.`);
      }
      return `${label}: ${selectedChoice[1]}`;
    })
    .join("\n");

  let response: Response;
  try {
    response = await fetch(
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
        signal: AbortSignal.timeout(20000),
      }
    );
  } catch (error) {
    console.error("Gemini request failed:", error);
    throw new HanakotobaGenerationError(
      "Could not connect to Gemini. Check your network and try again.",
      502
    );
  }

  if (!response.ok) {
    console.error(`Gemini request failed with status ${response.status}.`);
    throw new HanakotobaGenerationError(
      "Gemini could not generate the flower phrase. Check your API key and try again.",
      502
    );
  }

  const data: GeminiGenerateContentResponse = await response.json();
  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new HanakotobaGenerationError(
      "Gemini returned an empty flower phrase. Please try again.",
      502
    );
  }

  return text.replace(/^["「『]|["」』]$/g, "").trim();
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
    if (error instanceof HanakotobaGenerationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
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
