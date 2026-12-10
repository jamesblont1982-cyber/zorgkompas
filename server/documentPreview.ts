import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { PortalDocument } from "../drizzle/schema";
import { storageGetSignedUrl } from "./storage";

const execFileAsync = promisify(execFile);
const PREVIEWABLE_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const PREVIEWABLE_DIRECT_TYPES = new Set(["application/pdf"]);
const MAX_PREVIEW_BYTES = 15 * 1024 * 1024;

function extensionForMimeType(mimeType: string) {
  if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return ".docx";
  if (mimeType === "application/msword") return ".doc";
  throw new Error("Dit bestandstype kan niet worden voorvertoond");
}

export async function createPortalDocumentPreview(document: PortalDocument) {
  if (!document.storageKey.startsWith("private/")) {
    throw new Error("Ongeldige private documentopslag");
  }

  const sourceUrl = await storageGetSignedUrl(document.storageKey, 300);
  if (PREVIEWABLE_DIRECT_TYPES.has(document.mimeType) || PREVIEWABLE_IMAGE_TYPES.has(document.mimeType)) {
    return { url: sourceUrl, mimeType: document.mimeType };
  }

  const extension = extensionForMimeType(document.mimeType);
  const response = await fetch(sourceUrl);
  if (!response.ok) throw new Error("Privédocument kon niet worden gelezen");
  const sourceBytes = Buffer.from(await response.arrayBuffer());
  if (sourceBytes.length > MAX_PREVIEW_BYTES) throw new Error("Document is te groot voor een preview");

  const directory = await mkdtemp(join(tmpdir(), "zorgkompas-preview-"));
  const sourcePath = join(directory, `document${extension}`);
  const outputPath = join(directory, "document.pdf");
  try {
    await writeFile(sourcePath, sourceBytes, { mode: 0o600 });
    await execFileAsync("libreoffice", [
      `-env:UserInstallation=${pathToFileURL(join(directory, "libreoffice-profile")).href}`,
      "--headless",
      "--norestore",
      "--nolockcheck",
      "--nofirststartwizard",
      "--convert-to",
      "pdf:writer_pdf_Export",
      "--outdir",
      directory,
      sourcePath,
    ], { timeout: 30_000 });
    const pdfBytes = await readFile(outputPath);
    if (pdfBytes.length > MAX_PREVIEW_BYTES) throw new Error("Preview is te groot");
    return {
      url: `data:application/pdf;base64,${pdfBytes.toString("base64")}`,
      mimeType: "application/pdf",
    };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
