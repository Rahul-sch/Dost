"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMaterialStore } from "@/stores/materialStore";

interface PDFUploaderProps {
  onUploadComplete?: () => void;
}

export function PDFUploader({ onUploadComplete }: PDFUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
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
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File too large. Maximum size is 10MB");
      return;
    }

    setError(null);
    setIsUploading(true);

    // Create material entry
    const material = addMaterial({
      title: file.name.replace(".pdf", ""),
      type: "pdf",
      filename: file.name,
      fileSize: file.size,
      status: "uploading",
    });

    try {
      // Upload and process
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/materials/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      // Update material with extracted content
      updateMaterial(material.id, {
        status: "ready",
        content: data.content,
        summary: data.summary,
        pageCount: data.pageCount,
        processedAt: new Date(),
      });

      onUploadComplete?.();
    } catch (err) {
      console.error("Upload error:", err);
      updateMaterial(material.id, {
        status: "error",
        error: err instanceof Error ? err.message : "Upload failed",
      });
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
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
          <span className="text-4xl mb-4 block">📄</span>
          <p className="text-muted-foreground mb-4">
            {isDragging
              ? "Drop your PDF here..."
              : "Drag and drop a PDF file here, or click to browse"}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleFileSelect}
          />
          <Button
            variant="outline"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {isUploading ? "Processing..." : "Choose File"}
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            Maximum file size: 10MB
          </p>
        </CardContent>
      </Card>

      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  );
}
