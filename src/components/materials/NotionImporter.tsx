"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMaterialStore } from "@/stores/materialStore";

interface NotionImporterProps {
  onImportComplete?: () => void;
}

export function NotionImporter({ onImportComplete }: NotionImporterProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addMaterial = useMaterialStore((state) => state.addMaterial);
  const updateMaterial = useMaterialStore((state) => state.updateMaterial);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    // Accept ZIP files or markdown files
    const isZip = file.name.toLowerCase().endsWith(".zip");
    const isMarkdown = file.name.toLowerCase().endsWith(".md");

    if (!isZip && !isMarkdown) {
      setError("Please upload a Notion export ZIP file or a Markdown file");
      return;
    }

    setError(null);
    setIsProcessing(true);

    // Create material entry
    const material = addMaterial({
      title: file.name.replace(/\.(zip|md)$/i, ""),
      type: "notion",
      filename: file.name,
      fileSize: file.size,
      status: "processing",
    });

    try {
      if (isMarkdown) {
        // Direct markdown file
        const content = await file.text();
        updateMaterial(material.id, {
          status: "ready",
          content,
          summary: content.slice(0, 500) + (content.length > 500 ? "..." : ""),
          processedAt: new Date(),
        });
      } else {
        // ZIP file - needs server-side processing
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/materials/notion", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Import failed");
        }

        updateMaterial(material.id, {
          status: "ready",
          content: data.content,
          summary: data.summary,
          pageCount: data.pageCount,
          processedAt: new Date(),
        });
      }

      onImportComplete?.();
    } catch (err) {
      console.error("Import error:", err);
      updateMaterial(material.id, {
        status: "error",
        error: err instanceof Error ? err.message : "Import failed",
      });
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div>
      <Card
        className={`border-2 border-dashed transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted hover:border-muted-foreground/50"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="py-8 text-center">
          <span className="text-4xl mb-4 block">📝</span>
          <p className="text-muted-foreground mb-2">
            {isDragging
              ? "Drop your Notion export here..."
              : "Drag and drop a Notion export (ZIP) or Markdown file"}
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            Export from Notion: Settings → Export → Markdown & CSV
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.md"
            className="hidden"
            onChange={handleFileSelect}
          />
          <Button
            variant="outline"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
          >
            {isProcessing ? "Processing..." : "Choose File"}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  );
}
