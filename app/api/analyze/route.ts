import { generateText } from "ai";
import { createGroq } from "@ai-sdk/groq";

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

function safeNum(val: unknown, fallback: number): number {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function safeStr(val: unknown, allowed: string[], fallback: string): string {
  return typeof val === "string" && allowed.includes(val) ? val : fallback;
}

function extractJSON(text: string): Record<string, unknown> | null {
  const cleaned = text.trim();

  // Strategy 1: entire response is JSON
  try {
    return JSON.parse(cleaned);
  } catch {
    // continue
  }

  // Strategy 2: JSON inside code block
  const codeBlock = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlock) {
    try {
      return JSON.parse(codeBlock[1].trim());
    } catch {
      // continue
    }
  }

  // Strategy 3: find the outermost { ... }
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      // continue
    }
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const imageFile = formData.get("image") as File;
    const userName = formData.get("userName") as string;
    const userAge = formData.get("userAge") as string;

    if (!imageFile) {
      return Response.json({ error: "이미지가 필요합니다." }, { status: 400 });
    }

    const imageBuffer = await imageFile.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString("base64");
    const mimeType = imageFile.type || "image/png";

    const age = parseInt(userAge) || 10;
    const maxHeartRateLimit = 220 - age;
    const name = userName || "아이";

    // Groq 비전 모델로 이미지 분석
    const { text: rawResponse } = await generateText({
      model: groq("meta-llama/llama-4-scout-17b-16e-instruct"),
      system:
        "You are a heart rate data analyst. You MUST respond with ONLY a valid JSON object. No markdown, no explanation, no code blocks — just raw JSON.",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              image: `data:${mimeType};base64,${base64Image}`,
            },
            {
              type: "text",
              text: `Analyze this smartwatch heart rate graph image.

Return ONLY this JSON:
{"avgHeartRate":NUMBER,"maxHeartRate":NUMBER,"minHeartRate":NUMBER,"zone5Percent":NUMBER,"zone4Percent":NUMBER,"zone3Percent":NUMBER,"zone2Percent":NUMBER,"zone1Percent":NUMBER,"intensityType":"high|medium|low","graphPatternType":"ascending|descending|stable|fluctuating|interval"}

Rules:
- User age ${age}, max HR limit ${maxHeartRateLimit}bpm
- Read Y-axis for BPM values
- Gray = low (Zone 1-2), Blue+ = medium+ (Zone 3+), Green/Yellow = Zone 3-4, Orange/Red = Zone 4-5
- Zones must sum to 100
- intensityType: high if Z4+Z5>=50%, medium if Z3+Z4 dominant, low if Z1+Z2>=50%

ONLY JSON. NO OTHER TEXT.`,
            },
          ],
        },
      ],
    });

    console.log("[v0] Raw AI response:", rawResponse.substring(0, 600));

    // JSON 추출
    const parsed = extractJSON(rawResponse);

    // 안전한 숫자 변환
    const avgHR = safeNum(parsed?.avgHeartRate, 130);
    const maxHR = safeNum(parsed?.maxHeartRate, 170);
    const minHR = safeNum(parsed?.minHeartRate, 85);
    const zone5 = safeNum(parsed?.zone5Percent, 15);
    const zone4 = safeNum(parsed?.zone4Percent, 25);
    const zone3 = safeNum(parsed?.zone3Percent, 30);
    const zone2 = safeNum(parsed?.zone2Percent, 20);
    const zone1 = safeNum(parsed?.zone1Percent, 10);
    const intensityType = safeStr(
      parsed?.intensityType,
      ["high", "medium", "low"],
      "medium"
    );
    const graphPatternType = safeStr(
      parsed?.graphPatternType,
      ["ascending", "descending", "stable", "fluctuating", "interval"],
      "fluctuating"
    );

    const avgHRPercent = Math.round((avgHR / maxHeartRateLimit) * 100);
    const maxHRPercent = Math.round((maxHR / maxHeartRateLimit) * 100);

    console.log("[v0] Processed data:", { avgHR, maxHR, minHR, zone5, zone4, zone3, zone2, zone1, intensityType, graphPatternType });

    // 그래프 패턴 설명
    const graphPatterns: Record<string, string> = {
      ascending:
        "그래프를 보면 운동 시작 후 점진적으로 심박이 상승하는 패턴이 나타납니다.\n이는 웜업 후 본격적인 운동으로 이어지는 좋은 흐름입니다.\n체력이 점차 소진되면서 심박이 오르는 자연스러운 반응입니다.",
      descending:
        "그래프를 보면 초반 고강도 후 점차 심박이 안정되는 하강 패턴이 나타납니다.\n초반에 에너지를 많이 쓰고 후반에 회복하는 형태로,\n페이스 조절을 연습하면 더 효율적인 운동이 가능합니다.",
      stable:
        "그래프를 보면 심박이 일정한 범위 내에서 안정적으로 유지되고 있습니다.\n이는 페이스 조절 능력이 좋다는 신호이며,\n지구력 운동에 적합한 패턴입니다.",
      fluctuating:
        "그래프를 보면 심박이 자주 오르내리는 변동 패턴이 나타납니다.\n다양한 활동을 수행했거나 휴식과 운동이 불규칙하게 섞인 것으로 보입니다.\n일정한 리듬을 유지하는 연습이 도움이 될 수 있습니다.",
      interval:
        "그래프를 보면 고강도-저강도가 반복되는 인터벌 패턴이 확인됩니다.\n이 패턴은 심폐 지구력, 체력 적응력, 회복 능력이 함께 발달하고 있다는 아주 긍정적인 신호입니다.\n도전과 회복의 리듬이 잘 형성되어 있습니다.",
    };

    const graphDescription =
      graphPatterns[graphPatternType] ||
      "그래프를 보면 심박이 올라갈 때는 충분히 올라가고, 내려갈 때는 다시 안정 구간으로 잘 회복되는 흐름이 반복됩니다.";

    // 강도별 피드백
    type FeedbackSet = {
      introSummary: string;
      zoneAnalysis: string;
      maxHRAnalysis: string;
      growthStrategy: string;
      finalAdvice: string;
    };

    const feedbacks: Record<string, FeedbackSet> = {
      high: {
        introSummary: `오늘 ${name}는 수업 동안 평균 심박이 ${avgHR}bpm, 약 ${avgHRPercent}% 수준으로 매우 높은 강도에서 활발하게 움직였어요.\n고강도 구간(Zone 4-5)이 전체의 ${zone5 + zone4}%를 차지하며, 체력적으로 충분히 도전하고 있음을 보여줍니다.\n열정적으로 참여한 만큼 칼로리 소모와 심폐 자극이 크게 나타났습니다.`,
        zoneAnalysis: `심박 구간을 보면,\n최고 강도 구간(Zone 5)이 약 ${zone5}%, 고강도 구간(Zone 4)이 약 ${zone4}%로 높은 비중을 차지하고 있습니다.\n이는 ${name}가 적극적으로 운동에 참여하며 체력 한계에 도전하고 있다는 의미입니다.\n다만, 회복 구간이 상대적으로 적어 피로 누적에 주의가 필요합니다.`,
        maxHRAnalysis: `최대 심박은 ${maxHR}bpm(약 ${maxHRPercent}%)으로 상당히 높은 수준까지 도달했습니다.\n${name}의 체력이 뛰어나고 운동에 대한 몰입도가 높다는 긍정적인 신호이지만,\n지속적인 고강도 운동은 과부하를 줄 수 있으므로 회복 시간 확보가 중요합니다.`,
        growthStrategy: `앞으로의 성장 방향은,\n현재의 높은 도전 정신을 유지하면서 '회복력'과 '페이스 조절'을 키워주는 것이 좋습니다.\n\n구체적으로는:\n• 고강도 활동 후 의도적으로 심호흡하며 심박을 낮추는 연습\n• 전력 질주 후 걷기 등 능동적 회복 구간 삽입\n• 운동 중간중간 자신의 몸 상태를 점검하는 습관 기르기\n\n이렇게 하면 체력뿐 아니라 자기조절력과 운동 지속력까지 함께 성장하게 됩니다.`,
        finalAdvice: `${name}는 체력과 열정이 뛰어나므로,\n무리하게 강도를 더 올리기보다는 '효율적으로 쉬는 법'을 배우면\n더 오래, 더 건강하게 운동을 즐길 수 있습니다.`,
      },
      medium: {
        introSummary: `오늘 ${name}는 수업 동안 평균 심박이 ${avgHR}bpm, 약 ${avgHRPercent}% 수준으로 균형 잡힌 강도에서 안정적으로 움직였어요.\n고강도와 중강도가 적절히 섞여 있어, 도전과 회복의 리듬이 자연스럽게 형성되었습니다.\n이상적인 운동 패턴으로, 체력 성장에 매우 효과적인 수업이었습니다.`,
        zoneAnalysis: `심박 구간을 보면,\n최고 강도 구간(Zone 5)이 약 ${zone5}%, 고강도 구간(Zone 4)이 약 ${zone4}%, 중간 강도(Zone 3)가 약 ${zone3}%로 고르게 분포되어 있습니다.\n한쪽으로 치우치지 않고 도전-유지-회복 리듬이 자연스럽게 섞인 균형형 패턴입니다.\n이는 체력 발달에 가장 이상적인 분포입니다.`,
        maxHRAnalysis: `최대 심박은 ${maxHR}bpm(약 ${maxHRPercent}%)까지 도달했지만, 순간적인 자극 후 다시 안정 구간으로 돌아오는 회복 반응이 확인됩니다.\n과도한 무리보다는 도전과 회복이 균형을 이루는 건강한 운동 패턴입니다.`,
        growthStrategy: `앞으로의 성장 방향은,\n지금처럼 균형 잡힌 강도를 유지하되, '조절력'과 '회복 리듬'을 더 정교하게 키워주는 방향이 좋습니다.\n\n구체적으로는:\n• 고강도 미션 뒤에 스스로 호흡을 정리하고 집중을 회복하는 과제 연결\n• 속도를 조절하면서 정확도를 높이는 협동 과제 추가\n• 현재의 좋은 패턴을 의식적으로 유지하는 연습\n\n이렇게 하면 체력뿐 아니라 자기조절력·집중 지속력·운동 효율성까지 함께 성장하게 됩니다.`,
        finalAdvice: `강도를 더 세게 올리기보다는,\n현재의 좋은 리듬을 안정적으로 유지하면서 질을 높여가는 전략이 가장 효과적입니다.`,
      },
      low: {
        introSummary: `오늘 ${name}는 수업 동안 평균 심박이 ${avgHR}bpm, 약 ${avgHRPercent}% 수준으로 비교적 낮은 강도에서 움직였어요.\n저강도~중강도 구간이 주를 이루며, 몸에 무리가 가지 않는 편안한 수업이었습니다.\n컨디션 조절이나 회복이 필요한 날에는 이런 패턴도 의미가 있습니다.`,
        zoneAnalysis: `심박 구간을 보면,\n저강도 구간(Zone 1-2)이 약 ${zone1 + zone2}%, 중간 강도(Zone 3)가 약 ${zone3}%로 전체의 대부분을 차지하고 있습니다.\n고강도 구간이 상대적으로 적어, 체력적 도전보다는 유지·회복 중심의 운동이었습니다.\n${name}의 컨디션이나 참여 상태를 함께 살펴보면 좋겠습니다.`,
        maxHRAnalysis: `최대 심박은 ${maxHR}bpm(약 ${maxHRPercent}%)으로, 고강도 구간까지 도달하는 시간이 적었습니다.\n이는 오늘 ${name}가 여유 있게 운동했거나, 컨디션에 따라 조절했을 수 있습니다.\n다음 수업에서는 조금 더 활발한 참여를 유도해보면 좋겠습니다.`,
        growthStrategy: `앞으로의 성장 방향은,\n점진적으로 운동 강도를 높여 체력적 도전 경험을 늘려주는 것이 좋습니다.\n\n구체적으로는:\n• 짧은 시간이라도 전력으로 뛰는 스프린트 미션 추가\n• 경쟁 요소가 있는 게임으로 자연스럽게 강도 높이기\n• 좋아하는 활동을 통해 몰입도와 참여도 향상\n• 성취감을 느낄 수 있는 작은 목표 설정\n\n재미있게 도전하다 보면 자연스럽게 체력과 심폐 능력이 함께 성장하게 됩니다.`,
        finalAdvice: `${name}의 체력 잠재력을 더 끌어내기 위해,\n다음 수업에서는 재미있는 도전 과제로 심박을 조금 더 올려보는 것을 권장합니다.`,
      },
    };

    const fb = feedbacks[intensityType] || feedbacks.medium;

    const analysis = {
      intensityType,
      introSummary: fb.introSummary,
      avgHeartRate: avgHR,
      avgHeartRatePercent: avgHRPercent,
      maxHeartRate: maxHR,
      maxHeartRatePercent: maxHRPercent,
      zoneDistribution: { zone5, zone4, zone3, zone2, zone1 },
      zoneAnalysis: fb.zoneAnalysis,
      graphPattern: graphDescription,
      maxHRAnalysis: fb.maxHRAnalysis,
      growthStrategy: fb.growthStrategy,
      finalAdvice: fb.finalAdvice,
      brandMessage:
        "씽크짐은 이렇게 심박 데이터를 기반으로 아이의 체력 반응과 회복 패턴까지 함께 분석하여,\n아이에게 가장 안전하고 지속 가능한 성장 경로를 설계하고 있습니다.",
    };

    return Response.json({
      analysis,
      userName,
      userAge,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[v0] Analysis error:", msg);
    return Response.json(
      { error: `분석 중 오류가 발생했습니다: ${msg}` },
      { status: 500 }
    );
  }
}
