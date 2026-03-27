import { NextResponse } from "next/server";

interface ZoneDistribution {
  zone5: number;
  zone4: number;
  zone3: number;
  zone2: number;
  zone1: number;
}

interface AnalysisData {
  introSummary: string;
  avgHeartRate: number;
  avgHeartRatePercent: number;
  maxHeartRate: number;
  maxHeartRatePercent: number;
  zoneDistribution: ZoneDistribution;
  zoneAnalysis: string;
  graphPattern: string;
  maxHRAnalysis: string;
  growthStrategy: string;
  finalAdvice: string;
  brandMessage: string;
}

export async function POST(req: Request) {
  try {
    const { analysis, userName, userAge, analyzedAt, imageData } =
      await req.json();

    const data = analysis as AnalysisData;
    const date = new Date(analyzedAt).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Generate HTML for PDF - 씽크짐 스타일
    const htmlContent = `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, sans-serif; background: #0a0a12; color: #e5e7eb; padding: 40px; line-height: 1.8; }
    .container { max-width: 800px; margin: 0 auto; }
    .header { text-align: center; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 2px solid #6366f1; }
    .logo { font-size: 24px; font-weight: bold; color: #6366f1; margin-bottom: 8px; }
    .title { font-size: 20px; color: #a5b4fc; font-weight: 600; }
    .subtitle { font-size: 14px; color: #9ca3af; margin-top: 8px; }
    
    .user-info { background: #16161f; padding: 20px; border-radius: 12px; margin-bottom: 24px; display: flex; gap: 40px; justify-content: center; }
    .user-info-item { text-align: center; }
    .user-info-label { color: #9ca3af; font-size: 12px; margin-bottom: 4px; }
    .user-info-value { font-size: 16px; font-weight: 600; color: #fff; }
    
    .section { background: #16161f; padding: 24px; border-radius: 12px; margin-bottom: 20px; }
    .section-highlight { background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.3); }
    .section-accent { background: rgba(20, 184, 166, 0.1); border: 1px solid rgba(20, 184, 166, 0.3); }
    .section-brand { background: #1e1e2e; border-left: 4px solid #6366f1; }
    
    .section-title { font-size: 14px; color: #6366f1; margin-bottom: 12px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
    .section-title-accent { color: #14b8a6; }
    
    .text-content { font-size: 15px; line-height: 1.9; color: #e5e7eb; white-space: pre-line; }
    .text-bold { font-weight: 600; color: #fff; }
    
    .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 24px; }
    .stat-card { background: #16161f; padding: 24px; border-radius: 12px; text-align: center; }
    .stat-label { color: #9ca3af; font-size: 13px; margin-bottom: 8px; display: flex; align-items: center; justify-content: center; gap: 6px; }
    .stat-value { font-size: 40px; font-weight: bold; color: #6366f1; }
    .stat-value-red { color: #ef4444; }
    .stat-unit { font-size: 16px; color: #6b7280; margin-left: 4px; }
    .stat-percent { font-size: 14px; color: #9ca3af; margin-top: 4px; }
    
    .zone-bar { height: 32px; border-radius: 8px; overflow: hidden; display: flex; margin-bottom: 16px; }
    .zone-segment { display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; color: #fff; }
    .zone-5 { background: #ef4444; }
    .zone-4 { background: #f97316; }
    .zone-3 { background: #eab308; }
    .zone-2 { background: #22c55e; }
    .zone-1 { background: #3b82f6; }
    
    .zone-legend { display: flex; justify-content: space-between; font-size: 11px; }
    .zone-legend-item { display: flex; align-items: center; gap: 6px; }
    .zone-dot { width: 10px; height: 10px; border-radius: 3px; }
    
    .image-section { text-align: center; margin-bottom: 24px; }
    .image-section img { max-width: 100%; border-radius: 12px; border: 2px solid #2d2d3d; }
    
    .footer { text-align: center; color: #6b7280; font-size: 11px; margin-top: 40px; padding-top: 20px; border-top: 1px solid #2d2d3d; }
    .footer p { margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">씽크짐</div>
      <div class="title">심박 기반 운동 결과 + 다음 단계 성장 전략</div>
    </div>
    
    <div class="user-info">
      <div class="user-info-item">
        <div class="user-info-label">이름</div>
        <div class="user-info-value">${userName || "미입력"}</div>
      </div>
      <div class="user-info-item">
        <div class="user-info-label">나이</div>
        <div class="user-info-value">${userAge || "-"}세</div>
      </div>
      <div class="user-info-item">
        <div class="user-info-label">분석일</div>
        <div class="user-info-value">${date}</div>
      </div>
    </div>

    ${
      imageData
        ? `
    <div class="image-section">
      <img src="${imageData}" alt="심박 데이터 이미지" />
    </div>
    `
        : ""
    }

    <!-- Intro Summary -->
    <div class="section">
      <p class="text-content">${data.introSummary}</p>
    </div>

    <!-- Stats Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">평균 심박수</div>
        <div class="stat-value">${data.avgHeartRate}<span class="stat-unit">bpm</span></div>
        <div class="stat-percent">약 ${data.avgHeartRatePercent}% 강도</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">최대 심박수</div>
        <div class="stat-value stat-value-red">${data.maxHeartRate}<span class="stat-unit">bpm</span></div>
        <div class="stat-percent">약 ${data.maxHeartRatePercent}% 강도</div>
      </div>
    </div>

    <!-- Zone Distribution -->
    <div class="section">
      <div class="section-title">심박 구간 분포</div>
      <div class="zone-bar">
        <div class="zone-segment zone-5" style="width: ${data.zoneDistribution.zone5}%">${data.zoneDistribution.zone5 > 8 ? data.zoneDistribution.zone5 + "%" : ""}</div>
        <div class="zone-segment zone-4" style="width: ${data.zoneDistribution.zone4}%">${data.zoneDistribution.zone4 > 8 ? data.zoneDistribution.zone4 + "%" : ""}</div>
        <div class="zone-segment zone-3" style="width: ${data.zoneDistribution.zone3}%">${data.zoneDistribution.zone3 > 8 ? data.zoneDistribution.zone3 + "%" : ""}</div>
        <div class="zone-segment zone-2" style="width: ${data.zoneDistribution.zone2}%">${data.zoneDistribution.zone2 > 8 ? data.zoneDistribution.zone2 + "%" : ""}</div>
        <div class="zone-segment zone-1" style="width: ${data.zoneDistribution.zone1}%">${data.zoneDistribution.zone1 > 8 ? data.zoneDistribution.zone1 + "%" : ""}</div>
      </div>
      <div class="zone-legend">
        <div class="zone-legend-item"><div class="zone-dot zone-5"></div>Zone 5 (${data.zoneDistribution.zone5}%)</div>
        <div class="zone-legend-item"><div class="zone-dot zone-4"></div>Zone 4 (${data.zoneDistribution.zone4}%)</div>
        <div class="zone-legend-item"><div class="zone-dot zone-3"></div>Zone 3 (${data.zoneDistribution.zone3}%)</div>
        <div class="zone-legend-item"><div class="zone-dot zone-2"></div>Zone 2 (${data.zoneDistribution.zone2}%)</div>
        <div class="zone-legend-item"><div class="zone-dot zone-1"></div>Zone 1 (${data.zoneDistribution.zone1}%)</div>
      </div>
    </div>

    <!-- Zone Analysis -->
    <div class="section">
      <p class="text-content">${data.zoneAnalysis}</p>
    </div>

    <!-- Graph Pattern -->
    <div class="section">
      <p class="text-content">${data.graphPattern}</p>
    </div>

    <!-- Max HR Analysis -->
    <div class="section">
      <p class="text-content">${data.maxHRAnalysis}</p>
    </div>

    <!-- Growth Strategy -->
    <div class="section section-highlight">
      <div class="section-title">앞으로의 성장 방향</div>
      <p class="text-content">${data.growthStrategy}</p>
    </div>

    <!-- Final Advice -->
    <div class="section section-accent">
      <p class="text-content text-bold">${data.finalAdvice}</p>
    </div>

    <!-- Brand Message -->
    <div class="section section-brand">
      <div class="section-title">씽크짐</div>
      <p class="text-content" style="font-size: 13px; color: #9ca3af;">${data.brandMessage}</p>
    </div>

    <div class="footer">
      <p>본 리포트는 심박 데이터 기반 분석 결과이며, 의료적 진단을 대체하지 않습니다.</p>
      <p style="margin-top: 10px; color: #6366f1;">씽크짐 | 아이의 안전하고 지속 가능한 성장을 위해</p>
    </div>
  </div>
</body>
</html>
    `;

    return NextResponse.json({
      html: htmlContent,
      fileName: `씽크짐_운동결과_${userName || "리포트"}_${new Date().toISOString().split("T")[0]}.pdf`,
    });
  } catch (error) {
    console.error("PDF generation error:", error);
    return NextResponse.json(
      { error: "PDF 생성 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
