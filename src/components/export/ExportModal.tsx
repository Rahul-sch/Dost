"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlanStore } from "@/stores/planStore";
import { useQuizStore } from "@/stores/quizStore";
import { useStatsStore } from "@/stores/statsStore";
import { createExportPackage, generateStatsCSV } from "@/lib/export/notionExport";
import JSZip from "jszip";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);

  const plans = usePlanStore((state) => state.plans);
  const sessions = usePlanStore((state) => state.sessions);
  const quizzes = useQuizStore((state) => state.quizzes);
  const { dailyStats, currentStreak, longestStreak } = useStatsStore();

  const handleExportMarkdown = async () => {
    setIsExporting(true);
    try {
      const files = createExportPackage({
        plans,
        sessions,
        quizzes,
        stats: dailyStats,
        currentStreak,
        longestStreak,
      });

      // Create ZIP file
      const zip = new JSZip();
      files.forEach((file) => {
        zip.file(file.filename, file.content);
      });

      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, "dost_export.zip");

      setExportComplete(true);
      setTimeout(() => setExportComplete(false), 3000);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCSV = () => {
    const csv = generateStatsCSV(dailyStats);
    const blob = new Blob([csv], { type: "text/csv" });
    downloadBlob(blob, "dost_stats.csv");
  };

  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      plans,
      sessions,
      quizzes,
      stats: dailyStats,
      currentStreak,
      longestStreak,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    downloadBlob(blob, "dost_backup.json");
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-lg mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <span>📤</span> Export Data
              </CardTitle>
              <CardDescription>
                Export your study data for backup or use in Notion
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Notion/Markdown Export */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">📝</span>
              <div className="flex-1">
                <h3 className="font-medium">Notion Export (Markdown)</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Export as markdown files you can import into Notion.
                  Includes study plans, analytics, and quiz results.
                </p>
                <Button
                  onClick={handleExportMarkdown}
                  disabled={isExporting}
                  className="w-full"
                >
                  {isExporting ? "Exporting..." : exportComplete ? "✓ Downloaded!" : "Download ZIP"}
                </Button>
              </div>
            </div>
          </div>

          {/* CSV Export */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">📊</span>
              <div className="flex-1">
                <h3 className="font-medium">Stats CSV</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Export daily statistics as a CSV file for spreadsheet analysis.
                </p>
                <Button
                  variant="outline"
                  onClick={handleExportCSV}
                  className="w-full"
                  disabled={dailyStats.length === 0}
                >
                  Download CSV
                </Button>
              </div>
            </div>
          </div>

          {/* JSON Backup */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">💾</span>
              <div className="flex-1">
                <h3 className="font-medium">Full Backup (JSON)</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Complete data backup in JSON format. Use this to restore
                  your data or transfer to another device.
                </p>
                <Button
                  variant="outline"
                  onClick={handleExportJSON}
                  className="w-full"
                >
                  Download Backup
                </Button>
              </div>
            </div>
          </div>

          {/* Data Summary */}
          <div className="bg-muted/50 rounded-lg p-3 text-sm">
            <p className="font-medium mb-1">Your data includes:</p>
            <ul className="text-muted-foreground space-y-0.5">
              <li>• {plans.length} study plan{plans.length !== 1 ? "s" : ""}</li>
              <li>• {sessions.length} session{sessions.length !== 1 ? "s" : ""}</li>
              <li>• {quizzes.length} quiz{quizzes.length !== 1 ? "zes" : ""}</li>
              <li>• {dailyStats.length} days of stats</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
