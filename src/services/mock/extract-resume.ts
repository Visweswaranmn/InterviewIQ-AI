import type { ResumeFileType } from '@/types/resume';

/**
 * Extract plain text from a resume file. Parsers are imported lazily so the
 * (sizeable) PDF/DOCX libraries only load when someone actually uploads a file,
 * keeping them out of the initial bundle.
 *
 * Extraction is best-effort: a corrupt or image-only file yields empty text
 * rather than failing the upload, so the user still keeps their document.
 */
export async function extractResumeText(
  arrayBuffer: ArrayBuffer,
  fileType: ResumeFileType,
): Promise<string> {
  try {
    const text =
      fileType === 'pdf'
        ? await extractPdf(arrayBuffer)
        : await extractDocx(arrayBuffer);
    return normalize(text);
  } catch (error) {
    console.warn('Resume text extraction failed:', error);
    return '';
  }
}

async function extractPdf(arrayBuffer: ArrayBuffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (
    await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  // Clone: pdfjs transfers/detaches the buffer, but we still need the original
  // for blob storage in the caller.
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer.slice(0) });
  const doc = await loadingTask.promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    // Preserve line structure using pdfjs' end-of-line markers, so downstream
    // heuristics (name/title/section detection) can rely on line breaks.
    const parts: string[] = [];
    for (const item of content.items) {
      if (!('str' in item)) continue;
      parts.push(item.str);
      parts.push(item.hasEOL ? '\n' : ' ');
    }
    pages.push(parts.join(''));
  }

  await loadingTask.destroy();
  return pages.join('\n\n');
}

async function extractDocx(arrayBuffer: ArrayBuffer): Promise<string> {
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

/** Collapse excessive whitespace while preserving paragraph breaks. */
function normalize(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
