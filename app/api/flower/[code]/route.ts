import { NextRequest, NextResponse } from "next/server";
import { buildFlowerSvg } from "@/app/flower-svg";
import {
  getSupabaseServerClient,
  SupabaseConfigurationError,
} from "@/lib/supabase-server";

export async function GET(
  _request: NextRequest,
  { params }: { params: { code: string } }
) {
  const code = params.code?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Visitor code is required" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
      .from("visitor_ID")
      .select("selections")
      .eq("code", code)
      .maybeSingle();

    if (error) {
      console.error("Supabase flower lookup failed:", error.message);
      return NextResponse.json({ error: "Could not look up visitor" }, { status: 500 });
    }

    if (!data || !data.selections) {
      return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
    }

    const svg = buildFlowerSvg(data.selections as Record<string, string>);
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("Error rendering flower SVG:", error);
    return NextResponse.json({ error: "Failed to render flower" }, { status: 500 });
  }
}
