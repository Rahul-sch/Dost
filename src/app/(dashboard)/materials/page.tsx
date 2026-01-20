"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PDFUploader } from "@/components/materials/PDFUploader";
import { NotionImporter } from "@/components/materials/NotionImporter";
import { useMaterialStore } from "@/stores/materialStore";
import { useChatStore } from "@/stores/chatStore";

export default function MaterialsPage() {
  const router = useRouter();
  const [showUploader, setShowUploader] = useState<"pdf" | "notion" | null>(null);
  const materials = useMaterialStore((state) => state.materials);
  const deleteMaterial = useMaterialStore((state) => state.deleteMaterial);
  const setSelectedMaterial = useChatStore((state) => state.setSelectedMaterial);

  const handleStudyWithDost = (materialId: string) => {
    setSelectedMaterial(materialId);
    router.push("/chat");
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown size";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Study Materials</h1>
          <p className="text-muted-foreground">
            Upload PDFs or import from Notion
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowUploader(showUploader === "pdf" ? null : "pdf")}>
            <span className="mr-2">📄</span>
            PDF
          </Button>
          <Button variant="outline" onClick={() => setShowUploader(showUploader === "notion" ? null : "notion")}>
            <span className="mr-2">📝</span>
            Notion
          </Button>
        </div>
      </div>

      {/* Upload Section */}
      {showUploader === "pdf" && (
        <div className="mb-6">
          <PDFUploader onUploadComplete={() => setShowUploader(null)} />
        </div>
      )}
      {showUploader === "notion" && (
        <div className="mb-6">
          <NotionImporter onImportComplete={() => setShowUploader(null)} />
        </div>
      )}

      {/* Materials List */}
      {materials.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <span className="text-6xl mb-4 block">📚</span>
            <h2 className="text-xl font-semibold mb-2">No materials yet</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Upload your study materials and DOST can help you learn from them
              using the Socratic method.
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => setShowUploader("pdf")}>
                <span className="mr-2">📄</span>
                Upload PDF
              </Button>
              <Button variant="outline" onClick={() => setShowUploader("notion")}>
                <span className="mr-2">📝</span>
                Import from Notion
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {materials.map((material) => (
            <Card key={material.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">
                      {material.type === "pdf" ? "📄" : "📝"}
                    </span>
                    <div>
                      <CardTitle className="text-base">{material.title}</CardTitle>
                      <CardDescription>
                        {formatFileSize(material.fileSize)}
                        {material.pageCount && ` • ${material.pageCount} pages`}
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirm("Delete this material?")) {
                        deleteMaterial(material.id);
                      }
                    }}
                  >
                    🗑️
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Status */}
                <div className="mb-3">
                  {material.status === "uploading" && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      Uploading...
                    </span>
                  )}
                  {material.status === "processing" && (
                    <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                      Processing...
                    </span>
                  )}
                  {material.status === "ready" && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      Ready
                    </span>
                  )}
                  {material.status === "error" && (
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                      Error: {material.error}
                    </span>
                  )}
                </div>

                {/* Summary */}
                {material.summary && (
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {material.summary}
                  </p>
                )}

                {/* Actions */}
                {material.status === "ready" && (
                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleStudyWithDost(material.id)}
                    >
                      Study with DOST
                    </Button>
                  </div>
                )}

                {/* Upload date */}
                <p className="text-xs text-muted-foreground mt-3">
                  Uploaded {format(new Date(material.uploadedAt), "MMM d, yyyy")}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Supported Formats */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Supported Formats</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span>📄</span> PDF Files
              </CardTitle>
              <CardDescription>
                Upload textbooks, lecture notes, or any PDF document. DOST will
                extract the text and help you study the content.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span>📝</span> Notion Export
              </CardTitle>
              <CardDescription>
                Export your Notion notes as a ZIP file (Markdown & CSV format)
                and import them here. Your notes become study material.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  );
}
