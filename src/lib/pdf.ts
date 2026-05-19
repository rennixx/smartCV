import { promises as fs } from "node:fs";
import path from "node:path";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

type PdfInput = {
  fullName: string;
  targetJob?: string | null;
  language: "ku" | "en" | "ar";
  lines: string[];
};

export async function generateCvPdf(input: PdfInput, cvId: string): Promise<string> {
  const document = await PDFDocument.create();
  let page = document.addPage([595.28, 841.89]);
  const font = await document.embedFont(StandardFonts.Helvetica);

  let y = 800;
  page.drawText(input.fullName || "CV", {
    x: 40,
    y,
    size: 20,
    font,
    color: rgb(0.1, 0.1, 0.1),
  });

  y -= 24;
  page.drawText(
    `Target Job: ${input.targetJob || "Not specified"} | Language: ${input.language.toUpperCase()}`,
    {
      x: 40,
      y,
      size: 10,
      font,
      color: rgb(0.3, 0.3, 0.3),
    },
  );

  y -= 24;
  for (const line of input.lines) {
    const safeLine = line.replace(/\s+/g, " ").trim();
    if (!safeLine) continue;
    page.drawText(safeLine.slice(0, 110), {
      x: 40,
      y,
      size: 11,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });
    y -= 16;
    if (y < 50) {
      y = 800;
      page = document.addPage([595.28, 841.89]);
    }
  }

  const bytes = await document.save();
  const timestamp = Date.now();
  const fileName = `${cvId}-${timestamp}.pdf`;
  const outputDir = path.join(process.cwd(), "public", "generated");
  await fs.mkdir(outputDir, { recursive: true });
  const outputPath = path.join(outputDir, fileName);
  await fs.writeFile(outputPath, bytes);

  return `/generated/${fileName}`;
}
