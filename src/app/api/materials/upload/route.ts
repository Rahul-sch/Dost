import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Check file type
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 10MB" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse PDF
    let pdfParse;
    try {
      pdfParse = require("pdf-parse");
    } catch (e) {
      return NextResponse.json(
        { error: "PDF parsing not available. Install pdf-parse package." },
        { status: 500 }
      );
    }

    const data = await pdfParse(buffer);

    // Extract text content
    const content = data.text || "";
    const pageCount = data.numpages || 1;

    // Generate a simple summary (first 500 chars)
    const summary = content.slice(0, 500).trim() + (content.length > 500 ? "..." : "");

    return NextResponse.json({
      success: true,
      filename: file.name,
      fileSize: file.size,
      pageCount,
      content,
      summary,
      characterCount: content.length,
    });
  } catch (error) {
    console.error("PDF upload error:", error);
    return NextResponse.json(
      { error: "Failed to process PDF" },
      { status: 500 }
    );
  }
}
