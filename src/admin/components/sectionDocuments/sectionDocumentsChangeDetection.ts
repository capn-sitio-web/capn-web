import type { SectionDocumentsData } from "./sectionDocuments.types";

function normalizeText(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();
}

type NormalizedSectionDocuments = {
  sectionTitle: string;
  documents: {
    institutionRef: string;
    title: string;
    description: string;
    validity: string;
    pdfUrl: string;
    newPdfKey: string;
  }[];
};

export function normalizeSectionDocuments(
  data: SectionDocumentsData
): NormalizedSectionDocuments {
  return {
    sectionTitle: normalizeText(data.sectionTitle),
    documents: data.documents.map((doc) => ({
      institutionRef: normalizeText(doc.institutionRef),
      title: normalizeText(doc.title),
      description: normalizeText(doc.description),
      validity: normalizeText(doc.validity),
      pdfUrl: doc.pdf.file ? "" : normalizeText(doc.pdf.url),
      newPdfKey: doc.pdf.file
        ? `${doc.pdf.file.name}:${doc.pdf.file.size}:${doc.pdf.file.lastModified}`
        : "",
    })),
  };
}

export function hasSectionDocumentsChanges(
  current: SectionDocumentsData,
  saved: SectionDocumentsData
): boolean {
  return (
    JSON.stringify(normalizeSectionDocuments(current)) !==
    JSON.stringify(normalizeSectionDocuments(saved))
  );
}
