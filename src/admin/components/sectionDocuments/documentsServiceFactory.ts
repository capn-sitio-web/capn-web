import { axiosClient } from "../../config/axiosClient";
import type { SectionDocumentsData } from "./sectionDocuments.types";

type SectionDocumentsApiPayload = {
  seccionId: number | null;
  sectionTitle: string;
  documents: {
    id: string;
    documentId?: number | null;
    institutionRef: string;
    title: string;
    description: string;
    validity: string;
    pdfUrl: string;
    pdfFileName: string;
    thumbnailUrl: string;
  }[];
};

type SectionDocumentsApiResponse = {
  message: string;
  data: SectionDocumentsApiPayload;
};

function mapDocumentsFromApi(
  data: SectionDocumentsApiPayload
): SectionDocumentsData {
  return {
    seccionId: data.seccionId,
    sectionTitle: data.sectionTitle,
    documents: data.documents.map((doc) => ({
      id: doc.id,
      documentId: doc.documentId ?? null,
      institutionRef: doc.institutionRef,
      title: doc.title,
      description: doc.description,
      validity: doc.validity,
      pdf: {
        file: null,
        url: doc.pdfUrl ?? "",
        fileName: doc.pdfFileName ?? "",
      },
      thumbnail: {
        file: null,
        previewUrl: doc.thumbnailUrl ?? "",
      },
    })),
  };
}

export function createSectionDocumentsService(endpoint: string) {
  return {
    async obtenerDocumentos(): Promise<SectionDocumentsData> {
      const response =
        await axiosClient.get<SectionDocumentsApiResponse>(endpoint);
      return mapDocumentsFromApi(response.data.data);
    },

    async actualizarDocumentos(
      data: SectionDocumentsData
    ): Promise<SectionDocumentsData> {
      const formData = new FormData();
      formData.append("sectionTitle", data.sectionTitle);

      data.documents.forEach((doc, index) => {
        formData.append(`documents[${index}][id]`, doc.id);
        formData.append(
          `documents[${index}][documentId]`,
          doc.documentId ? String(doc.documentId) : ""
        );
        formData.append(`documents[${index}][institutionRef]`, doc.institutionRef);
        formData.append(`documents[${index}][title]`, doc.title);
        formData.append(`documents[${index}][description]`, doc.description);
        formData.append(`documents[${index}][validity]`, doc.validity);

        if (doc.pdf.file) {
          formData.append(`documents[${index}][pdf]`, doc.pdf.file);
        }

        if (doc.thumbnail.file) {
          formData.append(`documents[${index}][thumbnail]`, doc.thumbnail.file);
        }
      });

      const response = await axiosClient.post<SectionDocumentsApiResponse>(
        endpoint,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return mapDocumentsFromApi(response.data.data);
    },
  };
}
