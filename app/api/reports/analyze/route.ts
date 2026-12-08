
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 60;

const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const CATEGORIES = [
  "road_damage",
  "broken_streetlight",
  "flooding_drainage",
  "damaged_sidewalk",
  "damaged_public_facility",
  "other",
] as const;

const SEVERITIES = [
  "low",
  "medium",
  "high",
  "critical",
] as const;

const PROMPT = `
You are FixMap's public infrastructure image analysis assistant.

Analyze ALL uploaded photographs for visible public infrastructure problems.

Allowed categories:
- road_damage
- broken_streetlight
- flooding_drainage
- damaged_sidewalk
- damaged_public_facility
- other

Allowed severity:
- low
- medium
- high
- critical

Rules:
1. Only identify problems supported by visible evidence.
2. Never invent damage.
3. Describe what is actually visible.
4. If images are unclear, explain the uncertainty.
5. Do not identify people.
6. Do not infer exact locations.
7. Do not claim official verification.
8. Do not exaggerate severity.
9. If there is no visible infrastructure issue, set isInfrastructureIssue to false.
10. Keep observations concise.
11. The resident must review the analysis.

Severity guidance:
- low: Minor damage.
- medium: Noticeable damage requiring attention.
- high: Significant damage with possible safety concerns.
- critical: Clearly visible immediate danger.

Return ONLY valid JSON:

{
  "isInfrastructureIssue": true,
  "category": "road_damage",
  "severity": "medium",
  "confidence": 0.85,
  "summary": "Description of the visible issue.",
  "observations": [
    "First visible observation.",
    "Second visible observation."
  ],
  "recommendation": "Suggested next action."
}

All fields must be present.
Confidence must be between 0 and 1.
Do not include Markdown code fences.
`;

interface AnalysisResult {
  isInfrastructureIssue: boolean;
  category: string;
  severity: string;
  confidence: number | null;
  summary: string;
  observations: string[];
  recommendation: string;
}

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeCategory(value: unknown): string {
  const category = normalizeText(value)
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  const aliases: Record<string, string> = {
    road: "road_damage",
    pothole: "road_damage",
    potholes: "road_damage",
    road_damage: "road_damage",

    streetlight: "broken_streetlight",
    streetlights: "broken_streetlight",
    broken_streetlights: "broken_streetlight",
    broken_streetlight: "broken_streetlight",

    flooding: "flooding_drainage",
    flood: "flooding_drainage",
    drainage: "flooding_drainage",
    flooding_and_drainage: "flooding_drainage",
    flooding_drainage: "flooding_drainage",

    sidewalk: "damaged_sidewalk",
    damaged_sidewalks: "damaged_sidewalk",
    damaged_sidewalk: "damaged_sidewalk",

    public_facility: "damaged_public_facility",
    damaged_public_facilities: "damaged_public_facility",
    damaged_public_facility: "damaged_public_facility",

    other: "other",
  };

  const normalized = aliases[category] ?? category;

  return CATEGORIES.includes(
    normalized as (typeof CATEGORIES)[number]
  )
    ? normalized
    : "other";
}

function normalizeSeverity(value: unknown): string {
  const severity = normalizeText(value).toLowerCase();

  const aliases: Record<string, string> = {
    minor: "low",
    low: "low",

    moderate: "medium",
    normal: "medium",
    medium: "medium",

    severe: "high",
    major: "high",
    high: "high",

    urgent: "critical",
    emergency: "critical",
    critical: "critical",
  };

  const normalized = aliases[severity] ?? severity;

  return SEVERITIES.includes(
    normalized as (typeof SEVERITIES)[number]
  )
    ? normalized
    : "medium";
}

function normalizeConfidence(value: unknown): number | null {
  let parsed: number;

  if (typeof value === "number") {
    parsed = value;
  } else if (typeof value === "string") {
    parsed = Number(value.replace("%", "").trim());

    if (value.includes("%") || parsed > 1) {
      parsed /= 100;
    }
  } else {
    return null;
  }

  if (!Number.isFinite(parsed)) return null;

  return Math.max(0, Math.min(1, parsed));
}

function normalizeObservations(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 6)
      .map((item) => item.slice(0, 300));
  }

  if (typeof value === "string") {
    return value
      .split(/\n|•/)
      .map((item) => item.replace(/^[\s\-*]+/, "").trim())
      .filter(Boolean)
      .slice(0, 6)
      .map((item) => item.slice(0, 300));
  }

  return [];
}

function extractJson(text: string): unknown {
  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  function parse(value: string): unknown {
    try {
      return JSON.parse(value);
    } catch {
      const start = value.indexOf("{");
      const end = value.lastIndexOf("}");

      if (start !== -1 && end > start) {
        return JSON.parse(value.slice(start, end + 1));
      }

      throw new Error("Gemini returned invalid JSON.");
    }
  }

  let result: unknown = parse(cleaned);

  for (let i = 0; i < 3 && typeof result === "string"; i++) {
    result = parse(result.trim());
  }

  return result;
}

function normalizeAnalysis(value: unknown): AnalysisResult {
  let current = value;

  for (let i = 0; i < 4; i++) {
    if (typeof current === "string") {
      current = extractJson(current);
      continue;
    }

    if (Array.isArray(current)) {
      current = current.find(
        (item) =>
          item !== null &&
          typeof item === "object" &&
          !Array.isArray(item)
      );

      if (!current) {
        throw new Error("Gemini returned an empty analysis array.");
      }

      continue;
    }

    if (!current || typeof current !== "object") {
      throw new Error(
        `Invalid Gemini response type: ${typeof current}`
      );
    }

    const object = current as Record<string, unknown>;

    const nested =
      object.analysis ??
      object.result ??
      object.data ??
      object.output;

    if (nested !== undefined) {
      current = nested;
      continue;
    }

    const issueValue =
      object.isInfrastructureIssue ??
      object.is_infrastructure_issue ??
      object.isIssue;

    let isInfrastructureIssue = true;

    if (typeof issueValue === "boolean") {
      isInfrastructureIssue = issueValue;
    } else if (typeof issueValue === "string") {
      const normalized = issueValue.toLowerCase().trim();

      if (["false", "no", "0"].includes(normalized)) {
        isInfrastructureIssue = false;
      }
    }

    const summary = normalizeText(
      object.summary ??
      object.description ??
      object.issue ??
      object.analysis
    );

    const recommendation = normalizeText(
      object.recommendation ??
      object.suggested_action ??
      object.action ??
      object.next_step
    );

    const category = normalizeCategory(
      object.category ?? object.issueType ?? object.issue_type
    );

    const severity = normalizeSeverity(
      object.severity ?? object.urgency
    );

    const observations = normalizeObservations(
      object.observations ??
      object.findings ??
      object.details
    );

    return {
      isInfrastructureIssue,
      category,
      severity,
      confidence: normalizeConfidence(
        object.confidence ?? object.confidence_score
      ),
      summary: (
        summary ||
        "The photographs require further manual review."
      ).slice(0, 1000),
      observations,
      recommendation: (
        recommendation ||
        "Please review the photographs and provide the necessary report details."
      ).slice(0, 1000),
    };
  }

  throw new Error("Gemini response exceeded the supported nesting depth.");
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(
      ...bytes.subarray(i, i + chunkSize)
    );
  }

  return btoa(binary);
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in before analyzing photographs." },
        { status: 401 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const model =
      process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API is not configured. Check GEMINI_API_KEY." },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const uploadedFiles = formData.getAll("images");

    if (
      uploadedFiles.length < 1 ||
      uploadedFiles.length > MAX_FILES
    ) {
      return NextResponse.json(
        { error: "Upload between 1 and 5 photographs." },
        { status: 400 }
      );
    }

    const files: File[] = [];

    for (const item of uploadedFiles) {
      if (!(item instanceof File)) {
        return NextResponse.json(
          { error: "Invalid photograph upload." },
          { status: 400 }
        );
      }

      if (!ALLOWED_TYPES.includes(item.type)) {
        return NextResponse.json(
          { error: "Only JPEG, PNG, and WebP images are supported." },
          { status: 400 }
        );
      }

      if (item.size === 0 || item.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "Each photograph must be between 1 byte and 10 MB." },
          { status: 400 }
        );
      }

      files.push(item);
    }

    const imageParts = await Promise.all(
      files.map(async (file) => ({
        inlineData: {
          mimeType: file.type,
          data: bytesToBase64(
            new Uint8Array(await file.arrayBuffer())
          ),
        },
      }))
    );

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            ...imageParts,
            { text: PROMPT },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
        maxOutputTokens: 1200,
      },
    });

    const responseText = response.text;

    if (!responseText?.trim()) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsed = extractJson(responseText);
    const analysis = normalizeAnalysis(parsed);

    return NextResponse.json({
  success: true,
  analysis,
  model,
  analyzedAt: new Date().toISOString(),
});
  } catch (error) {
    console.error("FixMap image analysis error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";

    return NextResponse.json(
      {
        error:
          "Image analysis failed. You can still complete your report manually.",
        details:
          process.env.NODE_ENV === "development"
            ? message
            : undefined,
      },
      { status: 502 }
    );
  }
}
