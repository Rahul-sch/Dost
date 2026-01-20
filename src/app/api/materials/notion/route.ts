import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";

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
    if (!file.name.toLowerCase().endsWith(".zip")) {
      return NextResponse.json(
        { error: "Only ZIP files are supported for Notion imports" },
        { status: 400 }
      );
    }

    // Check file size (max 50MB for ZIPs)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 50MB" },
        { status: 400 }
      );
    }

    // Read ZIP file
    const arrayBuffer = await file.arrayBuffer();

    let zip;
    try {
      zip = await JSZip.loadAsync(arrayBuffer);
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid ZIP file" },
        { status: 400 }
      );
    }

    // Extract markdown files
    const markdownFiles: { name: string; content: string }[] = [];

    for (const [path, zipEntry] of Object.entries(zip.files)) {
      if (!zipEntry.dir && path.toLowerCase().endsWith(".md")) {
        const content = await zipEntry.async("string");
        markdownFiles.push({ name: path, content });
      }
    }

    if (markdownFiles.length === 0) {
      return NextResponse.json(
        { error: "No markdown files found in ZIP" },
        { status: 400 }
      );
    }

    // Combine all markdown content
    const combinedContent = markdownFiles
      .map((f) => {
        // Extract filename without path and extension
        const title = f.name.split("/").pop()?.replace(".md", "") || f.name;
        return `# ${title}\n\n${f.content}`;
      })
      .join("\n\n---\n\n");

    // Generate summary
    const summary = combinedContent.slice(0, 500).trim() +
      (combinedContent.length > 500 ? "..." : "");

    return NextResponse.json({
      success: true,
      filename: file.name,
      fileSize: file.size,
      pageCount: markdownFiles.length,
      content: combinedContent,
      summary,
      characterCount: combinedContent.length,
      filesProcessed: markdownFiles.map((f) => f.name),
    });
  } catch (error) {
    console.error("Notion import error:", error);
    return NextResponse.json(
      { error: "Failed to process Notion export" },
      { status: 500 }
    );
  }
}
