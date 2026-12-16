import { mapIconNameToMui } from "../public.mapper";

import type {
  PublicBannerData,
  PublicSectionData,
} from "../public.types";
import type { DocumentSectionItem } from "../../components/sections/DocumentsSection";

import type {
  AccreditationBanner,
  AccreditationQualityItem,
  AccreditationSectionGroup,
  AccreditationPageData,
  PublicAccreditationPageResponse,
  PublicDocumentsSectionData,
} from "./accreditation.types";

export function mapBannerToAccreditationBanner(
  data: PublicBannerData
): AccreditationBanner {
  return {
    title: data.sectionTitle,
    subtitle: data.description,
    image: data.image?.previewUrl || "",
  };
}

export function mapCertificadosToDocuments(
  data: PublicDocumentsSectionData
): AccreditationSectionGroup<DocumentSectionItem> {
  return {
    title: data.titulo,
    items: data.documentos.map((doc) => ({
      id: doc.id,
      institutionRef: doc.institucionReferencia,
      title: doc.titulo,
      description: doc.descripcion,
      validity: doc.vigencia,
      pdfUrl: doc.pdfUrl,
      thumbnailUrl: doc.miniaturaUrl,
    })),
  };
}

export function mapSistemaCalidadToCards(
  data: PublicSectionData
): AccreditationSectionGroup<AccreditationQualityItem> {
  return {
    title: data.titulo,
    subtitle: data.descripcion ?? undefined,
    items: data.elementos.map((item) => ({
      icon: mapIconNameToMui(item.icono),
      title: item.titulo,
      description: item.descripcion ?? "",
    })),
  };
}

export function mapAccreditationPageToAccreditationPageData(
  data: PublicAccreditationPageResponse["data"]
): AccreditationPageData {
  return {
    banner: data.banner ? mapBannerToAccreditationBanner(data.banner) : null,
    certificados: data.certificados
      ? mapCertificadosToDocuments(data.certificados)
      : null,
    sistemaCalidad: data.sistemaCalidad
      ? mapSistemaCalidadToCards(data.sistemaCalidad)
      : null,
  };
}
