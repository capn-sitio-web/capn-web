export type SectionDocumentItem = {
  id: string;
  documentId?: number | null;
  institutionRef: string;
  title: string;
  description: string;
  validity: string;
  pdf: {
    file: File | null;
    url: string;
    fileName: string;
  };
  thumbnail: {
    file: File | null;
    previewUrl: string;
  };
};

export type SectionDocumentsData = {
  seccionId?: number | null;
  sectionTitle: string;
  documents: SectionDocumentItem[];
};
