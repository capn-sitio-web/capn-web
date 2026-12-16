import type { SectionBannerData } from "../../../components/sectionBanner/sectionBanner.types";
import type { SectionCardsData } from "../../../components/sectionCardsIcon/sectionCards.types";
import type { SectionDocumentsData } from "../../../components/sectionDocuments/sectionDocuments.types";

// -------- Banner --------
export interface AccreditationBanner extends SectionBannerData {
  seccionId: number | null;
}

// -------- Certificados --------
export interface AccreditationCertificates extends SectionDocumentsData {
  seccionId: number | null;
}

// -------- Sistema de Calidad --------
export interface AccreditationQualitySystem extends SectionCardsData {
  seccionId: number | null;
}
