import { z } from "zod";
import type { SectionDocumentsData } from "./sectionDocuments.types";

const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const sectionDocumentItemSchema = z
  .object({
    id: z.string(),
    documentId: z.number().nullable().optional(),
    institutionRef: z
      .string()
      .trim()
      .min(1, "La institución y referencia son obligatorias")
      .max(120, "No debe exceder los 120 caracteres"),
    title: z
      .string()
      .trim()
      .min(1, "El título del documento es obligatorio")
      .max(150, "El título no debe exceder los 150 caracteres"),
    description: z
      .string()
      .trim()
      .min(1, "La descripción es obligatoria")
      .max(1000, "La descripción no debe exceder los 1000 caracteres"),
    validity: z
      .string()
      .trim()
      .min(1, "La vigencia es obligatoria")
      .max(150, "La vigencia no debe exceder los 150 caracteres"),
    pdf: z.object({
      file: z.instanceof(File).nullable(),
      url: z.string(),
      fileName: z.string(),
    }),
    thumbnail: z.object({
      file: z.instanceof(File).nullable(),
      previewUrl: z.string(),
    }),
  })
  .superRefine((doc, ctx) => {
    const hasFile = Boolean(doc.pdf.file);
    const hasExistingUrl = Boolean(doc.pdf.url?.trim());

    if (!hasFile && !hasExistingUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["pdf"],
        message: "El archivo PDF es obligatorio",
      });
      return;
    }

    if (doc.pdf.file) {
      const isPdfMime = doc.pdf.file.type === "application/pdf";
      const isPdfExt = doc.pdf.file.name.toLowerCase().endsWith(".pdf");
      if (!isPdfMime && !isPdfExt) {
        ctx.addIssue({
          code: "custom",
          path: ["pdf"],
          message: "El archivo debe tener formato PDF",
        });
      }
      if (doc.pdf.file.size > MAX_PDF_SIZE_BYTES) {
        ctx.addIssue({
          code: "custom",
          path: ["pdf"],
          message: "El archivo PDF no debe superar los 15 MB",
        });
      }
    }
  });

export const sectionDocumentsSchema = z.object({
  sectionTitle: z
    .string()
    .trim()
    .min(3, "El título de la sección debe tener al menos 3 caracteres")
    .max(150, "El título no debe exceder los 150 caracteres"),
  documents: z
    .array(sectionDocumentItemSchema)
    .max(5, "Solo se permiten hasta 5 documentos"),
});

export type SectionDocumentsFormErrors = {
  sectionTitle?: string;
  documents?: {
    institutionRef?: string;
    title?: string;
    description?: string;
    validity?: string;
    pdf?: string;
  }[];
};

type ValidateSectionDocumentsResult =
  | {
      success: true;
      errors: SectionDocumentsFormErrors;
      data: SectionDocumentsData;
    }
  | {
      success: false;
      errors: SectionDocumentsFormErrors;
      data: null;
    };

export function validateSectionDocuments(
  data: SectionDocumentsData
): ValidateSectionDocumentsResult {
  const result = sectionDocumentsSchema.safeParse(data);

  if (result.success) {
    return {
      success: true,
      errors: {},
      data: result.data,
    };
  }

  const errors: SectionDocumentsFormErrors = {};

  result.error.issues.forEach((issue) => {
    const [field, index, docField] = issue.path;

    if (field === "sectionTitle") {
      errors.sectionTitle = issue.message;
    }

    if (field === "documents" && typeof index === "number" && docField) {
      if (!errors.documents) errors.documents = [];
      if (!errors.documents[index]) errors.documents[index] = {};

      const key = docField as keyof NonNullable<
        SectionDocumentsFormErrors["documents"]
      >[number];
      if (!errors.documents[index][key]) {
        errors.documents[index][key] = issue.message;
      }
    }
  });

  return {
    success: false,
    errors,
    data: null,
  };
}
