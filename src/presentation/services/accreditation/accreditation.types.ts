import type { ReactNode } from "react";
import type { PublicBannerData, PublicSectionData } from "../public.types";
import type { DocumentSectionItem } from "../../components/sections/DocumentsSection";

export type PublicDocumentItem = {
  id: number;
  institucionReferencia: string;
  titulo: string;
  descripcion: string;
  vigencia: string;
  pdfUrl: string;
  pdfFileName: string;
  miniaturaUrl: string;
};

export type PublicDocumentsSectionData = {
  idseccion: number;
  slug: string;
  titulo: string;
  documentos: PublicDocumentItem[];
};

export type PublicAccreditationPageResponse = {
  message: string;
  data: {
    banner: PublicBannerData | null;
    certificados: PublicDocumentsSectionData | null;
    sistemaCalidad: PublicSectionData | null;
  };
};

export type AccreditationBanner = {
  title: string;
  subtitle: string;
  image: string;
};

export type AccreditationQualityItem = {
  icon: ReactNode;
  title: string;
  description: string;
};

export type AccreditationSectionGroup<T> = {
  title: string;
  subtitle?: string;
  items: T[];
};

export type AccreditationPageData = {
  banner: AccreditationBanner | null;
  certificados: AccreditationSectionGroup<DocumentSectionItem> | null;
  sistemaCalidad: AccreditationSectionGroup<AccreditationQualityItem> | null;
};
