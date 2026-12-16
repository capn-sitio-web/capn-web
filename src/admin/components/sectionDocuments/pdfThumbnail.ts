import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export type PdfMetadataResult = {
  thumbnailFile: File | null;
  thumbnailPreviewUrl: string;
};

export async function extractPdfMetadata(
  pdfFile: File
): Promise<PdfMetadataResult> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

  const buffer = await pdfFile.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  try {
    const firstPage = await pdf.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1 });
    const targetWidth = 420;
    const scale = targetWidth / viewport.width;
    const scaledViewport = firstPage.getViewport({ scale });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      return {
        thumbnailFile: null,
        thumbnailPreviewUrl: "",
      };
    }

    canvas.width = Math.round(scaledViewport.width);
    canvas.height = Math.round(scaledViewport.height);

    await firstPage.render({
      canvas,
      canvasContext: context,
      viewport: scaledViewport,
    }).promise;

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), "image/png", 0.92);
    });

    if (!blob) {
      return {
        thumbnailFile: null,
        thumbnailPreviewUrl: "",
      };
    }

    const baseName = pdfFile.name.replace(/\.pdf$/i, "");
    const thumbnailFile = new File([blob], `${baseName}_thumb.png`, {
      type: "image/png",
    });
    const thumbnailPreviewUrl = URL.createObjectURL(blob);

    return {
      thumbnailFile,
      thumbnailPreviewUrl,
    };
  } finally {
    await loadingTask.destroy();
  }
}

export async function renderPdfFirstPageFromUrl(pdfUrl: string): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

  const loadingTask = pdfjs.getDocument({ url: pdfUrl });
  const pdf = await loadingTask.promise;

  try {
    const firstPage = await pdf.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1 });
    const targetWidth = 420;
    const scale = targetWidth / viewport.width;
    const scaledViewport = firstPage.getViewport({ scale });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return "";

    canvas.width = Math.round(scaledViewport.width);
    canvas.height = Math.round(scaledViewport.height);

    await firstPage.render({
      canvas,
      canvasContext: context,
      viewport: scaledViewport,
    }).promise;

    return canvas.toDataURL("image/png", 0.9);
  } finally {
    await loadingTask.destroy();
  }
}
