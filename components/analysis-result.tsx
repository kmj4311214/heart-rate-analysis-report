"use client";

import { Heart, TrendingUp, Zap, Target, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ZoneDistribution {
  zone5: number;
  zone4: number;
  zone3: number;
  zone2: number;
  zone1: number;
}

interface AnalysisData {
  intensityType: "high" | "medium" | "low";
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

const intensityLabels = {
  high: { label: "고강도", color: "bg-red-500/20 text-red-400 border-red-500/30" },
  medium: { label: "중강도", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  low: { label: "저강도", color: "bg-green-500/20 text-green-400 border-green-500/30" },
};

interface AnalysisResultProps {
  data: AnalysisData;
  userName?: string;
  analyzedAt: string;
}

const zoneColors = {
  zone5: { bg: "bg-red-500", label: "Zone 5 (최고강도)", color: "text-red-400" },
  zone4: { bg: "bg-orange-500", label: "Zone 4 (고강도)", color: "text-orange-400" },
  zone3: { bg: "bg-yellow-500", label: "Zone 3 (중강도)", color: "text-yellow-400" },
  zone2: { bg: "bg-green-500", label: "Zone 2 (저강도)", color: "text-green-400" },
  zone1: { bg: "bg-blue-500", label: "Zone 1 (회복)", color: "text-blue-400" },
};

export function AnalysisResult({
  data,
  userName,
  analyzedAt,
}: AnalysisResultProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-foreground">
            심박 기반 운동 결과 + 다음 단계 성장 전략
          </h3>
          <span className={cn(
            "px-3 py-1 rounded-full text-sm font-semibold border",
            intensityLabels[data.intensityType].color
          )}>
            {intensityLabels[data.intensityType].label} 운동
          </span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {userName && `${userName} · `}
          {new Date(analyzedAt).toLocaleDateString("ko-KR", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Intro Summary */}
      <div className="bg-card border border-border rounded-xl p-5">
        <p className="text-foreground leading-relaxed whitespace-pre-line">
          {data.introSummary}
        </p>
      </div>

      {/* Heart Rate Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 text-muted-foreground mb-3">
            <Heart className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium">평균 심박수</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-primary">
              {data.avgHeartRate}
            </span>
            <span className="text-muted-foreground">bpm</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            약 {data.avgHeartRatePercent}% 강도
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 text-muted-foreground mb-3">
            <TrendingUp className="w-5 h-5 text-chart-5" />
            <span className="text-sm font-medium">최대 심박수</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-chart-5">
              {data.maxHeartRate}
            </span>
            <span className="text-muted-foreground">bpm</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            약 {data.maxHeartRatePercent}% 강도
          </p>
        </div>
      </div>

      {/* Zone Distribution */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-accent" />
          <h4 className="font-semibold text-foreground">심박 구간 분포</h4>
        </div>
        
        {/* Zone Bar */}
        <div className="h-8 rounded-lg overflow-hidden flex mb-4">
          {Object.entries(data.zoneDistribution)
            .sort(([a], [b]) => {
              const order = ["zone5", "zone4", "zone3", "zone2", "zone1"];
              return order.indexOf(a) - order.indexOf(b);
            })
            .map(([zone, percent]) => (
              <div
                key={zone}
                className={cn(
                  zoneColors[zone as keyof typeof zoneColors].bg,
                  "flex items-center justify-center text-xs font-bold text-white transition-all"
                )}
                style={{ width: `${percent}%` }}
              >
                {percent > 10 && `${percent}%`}
              </div>
            ))}
        </div>
        
        {/* Zone Legend */}
        <div className="grid grid-cols-5 gap-2 text-xs">
          {Object.entries(zoneColors).map(([zone, config]) => (
            <div key={zone} className="flex items-center gap-1.5">
              <div className={cn("w-3 h-3 rounded", config.bg)} />
              <span className="text-muted-foreground">
                {data.zoneDistribution[zone as keyof ZoneDistribution]}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Zone Analysis */}
      <div className="bg-card border border-border rounded-xl p-5">
        <p className="text-foreground leading-relaxed whitespace-pre-line">
          {data.zoneAnalysis}
        </p>
      </div>

      {/* Graph Pattern Analysis */}
      <div className="bg-card border border-border rounded-xl p-5">
        <p className="text-foreground leading-relaxed whitespace-pre-line">
          {data.graphPattern}
        </p>
      </div>

      {/* Max HR Analysis */}
      <div className="bg-card border border-border rounded-xl p-5">
        <p className="text-foreground leading-relaxed whitespace-pre-line">
          {data.maxHRAnalysis}
        </p>
      </div>

      {/* Growth Strategy */}
      <div className="bg-primary/10 border border-primary/30 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-5 h-5 text-primary" />
          <h4 className="font-semibold text-primary">앞으로의 성장 방향</h4>
        </div>
        <p className="text-foreground leading-relaxed whitespace-pre-line">
          {data.growthStrategy}
        </p>
      </div>

      {/* Final Advice */}
      <div className="bg-accent/10 border border-accent/30 rounded-xl p-5">
        <p className="text-foreground leading-relaxed whitespace-pre-line font-medium">
          {data.finalAdvice}
        </p>
      </div>

      {/* Brand Message */}
      <div className="bg-secondary rounded-xl p-5 border-l-4 border-primary">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-primary">씽크짐</span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
          {data.brandMessage}
        </p>
      </div>
    </div>
  );
}
