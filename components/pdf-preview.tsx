"use client";

import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PDFPreviewProps {
  html: string;
  fileName: string;
  onDownload: () => void;
}

export function PDFPreview({ html, fileName, onDownload }: PDFPreviewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-medium">PDF 리포트 생성 완료</p>
            <p className="text-sm text-muted-foreground">{fileName}</p>
          </div>
        </div>
        <Button onClick={onDownload} variant="outline" size="sm">
          <Download className="w-4 h-4 mr-2" />
          다운로드
        </Button>
      </div>

      <div className="border border-border rounded-xl overflow-hidden bg-background/50">
        <div className="bg-card px-4 py-2 border-b border-border flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-destructive/50" />
            <span className="w-3 h-3 rounded-full bg-warning/50" />
            <span className="w-3 h-3 rounded-full bg-success/50" />
          </div>
          <span className="text-xs text-muted-foreground ml-2">
            PDF 미리보기
          </span>
        </div>
        <div className="h-96 overflow-auto">
          <iframe
            srcDoc={html}
            title="PDF Preview"
            className="w-full h-full border-0"
            sandbox="allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
}
