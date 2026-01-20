export interface Material {
  id: string;
  title: string;
  type: "pdf" | "notion";
  filename?: string;
  fileSize?: number;
  content?: string; // Extracted text content
  uploadedAt: Date;
  processedAt?: Date;
  status: "uploading" | "processing" | "ready" | "error";
  error?: string;
  pageCount?: number;
  summary?: string;
}

export interface MaterialChunk {
  id: string;
  materialId: string;
  content: string;
  pageNumber?: number;
  startChar: number;
  endChar: number;
}
