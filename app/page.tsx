"use client";

import { useState } from "react";
import { Heart, Sparkles, ArrowRight, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUploader } from "@/components/image-uploader";
import { AnalysisResult } from "@/components/analysis-result";
import { PDFPreview } from "@/components/pdf-preview";
import { ProgressSteps, type Step } from "@/components/progress-steps";
import { Spinner } from "@/components/ui/spinner";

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

interface AnalysisResponse {
  analysis: AnalysisData;
  userName: string;
  userAge: string;
  analyzedAt: string;
}

interface PDFResponse {
  html: string;
  fileName: string;
}

export default function HomePage() {
  const [currentStep, setCurrentStep] = useState<Step>("upload");
  const [completedSteps, setCompletedSteps] = useState<Step[]>([]);

  // Form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [userAge, setUserAge] = useState("");

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(
    null
  );

  // PDF state
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [pdfData, setPdfData] = useState<PDFResponse | null>(null);
  
  // Error state
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (file: File, preview: string) => {
    setSelectedFile(file);
    setImagePreview(preview);
    setError(null);
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("userName", userName);
      formData.append("userAge", userAge);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      
      if (!response.ok) {
        setError(data.error || "분석에 실패했습니다. 다시 시도해주세요.");
        return;
      }

      setAnalysisData(data);
      setCompletedSteps((prev) => [...prev, "upload", "analyze"]);
      setCurrentStep("pdf");

      // Auto-generate PDF
      await generatePDF(data);
    } catch (err) {
      console.error("Analysis error:", err);
      setError("분석 중 오류가 발생했습니다. 이미지를 확인하고 다시 시도해주세요.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generatePDF = async (analysis: AnalysisResponse) => {
    setIsGeneratingPDF(true);
    try {
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...analysis,
          imageData: imagePreview,
        }),
      });

      if (!response.ok) {
        throw new Error("PDF generation failed");
      }

      const data = await response.json();
      setPdfData(data);
      setCompletedSteps((prev) => [...prev, "pdf"]);
    } catch (error) {
      console.error("PDF error:", error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!pdfData) return;

    const blob = new Blob([pdfData.html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = pdfData.fileName.replace(".pdf", ".html");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setCurrentStep("upload");
    setCompletedSteps([]);
    setSelectedFile(null);
    setImagePreview(null);
    setUserName("");
    setUserAge("");
    setAnalysisData(null);
    setPdfData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold">씽크짐</h1>
              <p className="text-xs text-muted-foreground">
                심박 기반 운동 분석 플랫폼
              </p>
            </div>
          </div>
          {completedSteps.length > 0 && (
            <Button variant="ghost" size="sm" onClick={handleReset}>
              새로운 분석
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Progress Steps */}
        <div className="mb-10">
          <ProgressSteps
            currentStep={currentStep}
            completedSteps={completedSteps}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Upload & Form */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                심박 데이터 업로드
              </h2>

              <ImageUploader
                onImageSelect={handleImageSelect}
                selectedImage={imagePreview}
                onClear={handleClearImage}
              />

              {selectedFile && (
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        이름 (선택)
                      </label>
                      <Input
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        placeholder="홍길동"
                        className="bg-secondary border-border"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        나이 (선택)
                      </label>
                      <Input
                        type="number"
                        value={userAge}
                        onChange={(e) => setUserAge(e.target.value)}
                        placeholder="35"
                        className="bg-secondary border-border"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <p className="text-sm">{error}</p>
                    </div>
                  )}

                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="w-full"
                    size="lg"
                  >
                    {isAnalyzing ? (
                      <>
                        <Spinner className="w-4 h-4 mr-2" />
                        AI 분석 중...
                      </>
                    ) : (
                      <>
                        AI 분석 시작
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* PDF Preview */}
            {pdfData && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <PDFPreview
                  html={pdfData.html}
                  fileName={pdfData.fileName}
                  onDownload={handleDownloadPDF}
                />
              </div>
            )}

            {/* Loading state for PDF */}
            {isGeneratingPDF && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <div className="flex items-center justify-center gap-3 py-8">
                  <Spinner className="w-6 h-6 text-primary" />
                  <span className="text-muted-foreground">
                    PDF 리포트 생성 중...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Results */}
          <div className="space-y-6">
            {analysisData ? (
              <div className="bg-card border border-border rounded-2xl p-6">
                <AnalysisResult
                  data={analysisData.analysis}
                  userName={analysisData.userName}
                  analyzedAt={analysisData.analyzedAt}
                />
              </div>
            ) : (
              <div className="bg-card border border-border rounded-2xl p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-secondary mx-auto flex items-center justify-center mb-4">
                  <Heart className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">분석 결과 대기 중</h3>
                <p className="text-sm text-muted-foreground">
                  왼쪽에서 심박 이미지를 업로드하고
                  <br />
                  AI 분석을 시작해주세요.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="max-w-6xl mx-auto px-6 py-6 text-center text-sm text-muted-foreground">
          <p>
            씽크짐은 심박 데이터를 기반으로 아이의 체력 반응과 회복 패턴까지 함께
            분석하여,
          </p>
          <p className="mt-1">
            아이에게 가장 안전하고 지속 가능한 성장 경로를 설계하고 있습니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
