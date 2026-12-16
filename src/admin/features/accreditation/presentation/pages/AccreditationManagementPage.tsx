import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Card, CardContent, CircularProgress } from "@mui/material";
import PageHeader from "../../../../components/PageHeader";
import PageTabs, { type PageTabItem } from "../../../../components/PageTabs";
import FeedbackSnackbar, { type FeedbackState } from "../../../../components/FeedbackSnackbar";
// Tabs
import AccreditationBannerTab, { type AccreditationBannerTabHandle } from "../tabs/AccreditationBannerTab";
import SectionDocumentsTab, { type SectionDocumentsTabHandle } from "../../../../components/sectionDocuments/SectionDocumentsTab";
import QualitySystemTab, { type QualitySystemTabHandle } from "../tabs/QualitySystemTab";
// Types
import type { AccreditationBanner, AccreditationQualitySystem } from "../../domain/accreditation.types";
import type { SectionDocumentsData } from "../../../../components/sectionDocuments/sectionDocuments.types";
// Services
import { accreditationBannerService } from "../../data/accreditationBanner.service";
import { accreditationCertificatesService } from "../../data/accreditationCertificates.service";
import { accreditationQualitySystemService } from "../../data/accreditationQualitySystem.service";

type AccreditationTabKey = "banner" | "certificados" | "sistemaCalidad";
const ACCREDITATION_TABS: PageTabItem<AccreditationTabKey>[] = [
  { value: "banner", label: "Portada" },
  { value: "certificados", label: "Certificados" },
  { value: "sistemaCalidad", label: "Sistema de Calidad" },
];

export default function AccreditationManagementPage() {
  const [tab, setTab] = useState<AccreditationTabKey>("banner");
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Mensajes globales
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const showFeedback = useCallback((nextFeedback: FeedbackState) => {
    setFeedback(nextFeedback);
    setFeedbackOpen(true);
  }, []);

  // Estado persistido por sección
  const [savedBanner, setSavedBanner] = useState<AccreditationBanner>({
    seccionId: null,
    sectionTitle: "",
    description: "",
    image: {
      file: null,
      previewUrl: "",
      imageId: null,
      alt: "",
    },
  });
  
  const [savedQualitySystem, setSavedQualitySystem] = useState<AccreditationQualitySystem>({
    seccionId: null,
    sectionTitle: "",
    sectionDescription: "",
    cards: [
      {
        id: "1",
        icon: "document",
        title: "",
        description: "",
      },
    ],
  });

  const [savedCertificates, setSavedCertificates] = useState<SectionDocumentsData>({
    seccionId: null,
    sectionTitle: "",
    documents: [],
  });

  // Estados de carga por sección
  const [loadingBanner, setLoadingBanner] = useState(true);
  const [loadingCertificates, setLoadingCertificates] = useState(true);
  const [loadingQualitySystem, setLoadingQualitySystem] = useState(true);

  // ref para ejecutar submit() desde el botón del header
  const bannerRef = useRef<AccreditationBannerTabHandle | null>(null);
  const certificatesRef = useRef<SectionDocumentsTabHandle | null>(null);
  const qualitySystemRef = useRef<QualitySystemTabHandle | null>(null);
  
  const cargarBanner = useCallback(async () => {
    try {
      setLoadingBanner(true);
      const response = await accreditationBannerService.obtenerBanner();
      setSavedBanner(response);
    } catch (error) {
      console.error("Error al obtener banner:", error);
    } finally {
      setLoadingBanner(false);
    }
  }, []);

  const cargarCertificados = useCallback(async () => {
    try {
      setLoadingCertificates(true);
      const response = await accreditationCertificatesService.obtenerDocumentos();
      setSavedCertificates(response);
    } catch (error) {
      console.error("Error al obtener certificados:", error);
    } finally {
      setLoadingCertificates(false);
    }
  }, []);

  const cargarSistemaCalidad = useCallback(async () => {
    try {
      setLoadingQualitySystem(true);
      const response = await accreditationQualitySystemService.obtenerSistemaCalidad();
      setSavedQualitySystem(response);
    } catch (error) {
      console.error("Error al obtener sistema de calidad:", error);
    } finally {
      setLoadingQualitySystem(false);
    }
  }, []);

  useEffect(() => {
    cargarBanner();
    cargarCertificados();
    cargarSistemaCalidad();
  }, [cargarBanner, cargarCertificados, cargarSistemaCalidad]);

  const handleSave = useCallback(async () => {
    if (tab === "banner") return (await bannerRef.current?.submit()) ?? false;
    if (tab === "certificados") return (await certificatesRef.current?.submit()) ?? false;
    if (tab === "sistemaCalidad") return (await qualitySystemRef.current?.submit()) ?? false;
    return false;
  }, [tab]);

  // Cambiar de tab: si hay cambios pendientes, bloquea el cambio
  const handleTabChange = useCallback(
    (nextTab: AccreditationTabKey) => {
      if (nextTab === tab) return;
      if (hasChanges) {
        showFeedback({
          message: "Tienes cambios pendientes. Guarda antes de cambiar de pestaña.",
          severity: "warning",
        });
        return;
      }
      setTab(nextTab);
    },
    [tab, hasChanges, showFeedback]
  );

  // Wrapper general para mostrar mensaje de exito
  const handleSaveWithFeedback = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const savedOk = await handleSave();
      if (savedOk) {
        showFeedback({
          message: "Los cambios se guardaron correctamente.",
          severity: "success",
        });
      }
    } finally {
      setIsSaving(false);
    }
  }, [handleSave, isSaving, showFeedback]);

  return (
    <Box>
      <PageHeader
        title="Gestión de Acreditación"
        subtitle="Administra el contenido de la página Acreditación"
        disableSave={!hasChanges || isSaving}
        onSave={handleSaveWithFeedback}
      />

      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <PageTabs
          value={tab}
          tabs={ACCREDITATION_TABS}
          onChange={handleTabChange}
        />

        <CardContent sx={{ mt: 1 }}>
          {/* Banner */}
          {tab === "banner" ? (
            loadingBanner ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <AccreditationBannerTab
                ref={bannerRef}
                initialValue={savedBanner}
                onChanges={setHasChanges}
                onCommitSave={async (nextSaved) => {
                  const updated = await accreditationBannerService.actualizarBanner(nextSaved);
                  setSavedBanner(updated);
                  setHasChanges(false);
                }}
              />
            )
          ) : null}
          {/* Certificados */}
          {tab === "certificados" ? (
            loadingCertificates ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <SectionDocumentsTab
                ref={certificatesRef}
                initialValue={savedCertificates}
                onChanges={setHasChanges}
                onCommitSave={async (nextSaved) => {
                  const updated = await accreditationCertificatesService.actualizarDocumentos(nextSaved);
                  setSavedCertificates(updated);
                  setHasChanges(false);
                }}
              />
            )
          ) : null}
          {/* Sistema de calidad */}
          {tab === "sistemaCalidad" ? (
            loadingQualitySystem ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <QualitySystemTab
                ref={qualitySystemRef}
                initialValue={savedQualitySystem}
                onChanges={setHasChanges}
                onCommitSave={async (nextSaved) => {
                  const updated = await accreditationQualitySystemService.actualizarSistemaCalidad(nextSaved);
                  setSavedQualitySystem(updated);
                  setHasChanges(false);
                }}
              />
            )
          ) : null}
        </CardContent>
      </Card>
      {/* Mensaje de exito y advertencia */}
      <FeedbackSnackbar
        feedback={feedback}
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        onExited={() => setFeedback(null)}
      />
    </Box>
  );
}
