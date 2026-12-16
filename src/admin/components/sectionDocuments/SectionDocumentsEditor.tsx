import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormHelperText,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import UploadRoundedIcon from "@mui/icons-material/UploadRounded";
import type {
  SectionDocumentItem,
  SectionDocumentsData,
} from "./sectionDocuments.types";
import type { SectionDocumentsFormErrors } from "./sectionDocuments.validation";
import { extractPdfMetadata, renderPdfFirstPageFromUrl } from "./pdfThumbnail";

const MAX_DOCUMENTS = 5;

type SectionDocumentsEditorProps = {
  value: SectionDocumentsData;
  onChange: (value: SectionDocumentsData) => void;
  errors?: SectionDocumentsFormErrors;
  documentsTitle?: string;
  addButtonLabel?: string;
};

function createEmptyDocument(): SectionDocumentItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    documentId: null,
    institutionRef: "",
    title: "",
    description: "",
    validity: "",
    pdf: {
      file: null,
      url: "",
      fileName: "",
    },
    thumbnail: {
      file: null,
      previewUrl: "",
    },
  };
}

export default function SectionDocumentsEditor({
  value,
  onChange,
  errors,
  documentsTitle = "Documentos",
  addButtonLabel = "Agregar documento",
}: SectionDocumentsEditorProps) {
  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [pdfLocalErrors, setPdfLocalErrors] = useState<Record<string, string>>(
    {}
  );
  const [blobUrls, setBlobUrls] = useState<Record<string, { pdf?: string; thumb?: string }>>({});
  const [fallbackThumbs, setFallbackThumbs] = useState<Record<string, string>>({});
  const [docToDelete, setDocToDelete] = useState<{ id: string; label: string } | null>(null);

  useEffect(() => {
    let active = true;
    value.documents.forEach((doc) => {
      if (!doc.thumbnail.previewUrl && doc.pdf.url && !fallbackThumbs[doc.id]) {
        renderPdfFirstPageFromUrl(doc.pdf.url)
          .then((dataUrl) => {
            if (active && dataUrl) {
              setFallbackThumbs((prev) => ({ ...prev, [doc.id]: dataUrl }));
            }
          })
          .catch(() => {});
      }
    });
    return () => {
      active = false;
    };
  }, [value.documents, fallbackThumbs]);

  useEffect(() => {
    return () => {
      Object.values(blobUrls).forEach((entry) => {
        if (entry.pdf) URL.revokeObjectURL(entry.pdf);
        if (entry.thumb) URL.revokeObjectURL(entry.thumb);
      });
    };
  }, [blobUrls]);

  const handleSectionTitleChange = (sectionTitle: string) => {
    onChange({
      ...value,
      sectionTitle,
    });
  };

  const handleDocFieldChange = (
    docId: string,
    field: "institutionRef" | "title" | "description" | "validity",
    fieldValue: string
  ) => {
    onChange({
      ...value,
      documents: value.documents.map((doc) =>
        doc.id === docId ? { ...doc, [field]: fieldValue } : doc
      ),
    });
  };

  const handleAddDocument = () => {
    if (value.documents.length >= MAX_DOCUMENTS) return;
    onChange({
      ...value,
      documents: [...value.documents, createEmptyDocument()],
    });
  };

  const handleDeleteDocument = (docId: string) => {
    onChange({
      ...value,
      documents: value.documents.filter((doc) => doc.id !== docId),
    });
  };

  const handleConfirmDelete = () => {
    if (!docToDelete) return;
    handleDeleteDocument(docToDelete.id);
    setDocToDelete(null);
  };

  const handlePickPdf = (docId: string) => {
    fileInputsRef.current[docId]?.click();
  };

  const handlePdfChange = async (
    docId: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setPdfLocalErrors((prev) => ({
        ...prev,
        [docId]: "Selecciona un archivo en formato PDF válido.",
      }));
      return;
    }

    setPdfLocalErrors((prev) => {
      const next = { ...prev };
      delete next[docId];
      return next;
    });

    setProcessingId(docId);
    const pdfBlobUrl = URL.createObjectURL(file);

    try {
      const metadata = await extractPdfMetadata(file);

      setBlobUrls((prev) => {
        const previous = prev[docId];
        if (previous?.pdf) URL.revokeObjectURL(previous.pdf);
        if (previous?.thumb) URL.revokeObjectURL(previous.thumb);
        return {
          ...prev,
          [docId]: {
            pdf: pdfBlobUrl,
            thumb: metadata.thumbnailPreviewUrl,
          },
        };
      });

      onChange({
        ...value,
        documents: value.documents.map((doc) =>
          doc.id === docId
            ? {
                ...doc,
                pdf: {
                  file,
                  url: pdfBlobUrl,
                  fileName: file.name,
                },
                thumbnail: {
                  file: metadata.thumbnailFile,
                  previewUrl: metadata.thumbnailPreviewUrl,
                },
              }
            : doc
        ),
      });
    } catch {
      URL.revokeObjectURL(pdfBlobUrl);
      setPdfLocalErrors((prev) => ({
        ...prev,
        [docId]:
          "No se pudo leer el archivo PDF. Verifica que no esté dañado o protegido.",
      }));
    } finally {
      setProcessingId(null);
    }
  };

  const handlePreviewPdf = (doc: SectionDocumentItem) => {
    const targetUrl = doc.pdf.url;
    if (!targetUrl) return;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography fontWeight={700} sx={{ mb: 1 }}>
          Título de la sección
        </Typography>
        <TextField
          fullWidth
          value={value.sectionTitle}
          onChange={(event) => handleSectionTitleChange(event.target.value)}
          error={Boolean(errors?.sectionTitle)}
          helperText={errors?.sectionTitle}
        />
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5,
          mb: 2,
        }}
      >
        <Typography fontWeight={700}>
          {documentsTitle} ({value.documents.length})
        </Typography>

        <Tooltip
          title={
            value.documents.length >= MAX_DOCUMENTS
              ? `Máximo ${MAX_DOCUMENTS} documentos permitidos`
              : ""
          }
        >
          <span>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleAddDocument}
              disabled={value.documents.length >= MAX_DOCUMENTS}
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {addButtonLabel}
            </Button>
          </span>
        </Tooltip>
      </Box>

      {value.documents.length === 0 ? (
        <Box
          sx={{
            p: 3,
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 2.5,
            textAlign: "center",
            color: "text.secondary",
          }}
        >
          <Typography variant="body2">
            No hay documentos agregados. Si guardas sin documentos, esta sección no se mostrará en el sitio web.
          </Typography>
        </Box>
      ) : null}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2.5,
        }}
      >
        {value.documents.map((doc, index) => {
          const docErrors = errors?.documents?.[index];
          const pdfError = pdfLocalErrors[doc.id] || docErrors?.pdf;
          const isProcessing = processingId === doc.id;
          const hasPdf = Boolean(doc.pdf.file || doc.pdf.url);

          return (
            <Card
              key={doc.id}
              variant="outlined"
              sx={{ borderRadius: 2.5, height: "100%" }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Stack spacing={2}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography fontWeight={700}>
                      Documento {index + 1}
                    </Typography>

                    <Button
                      size="small"
                      color="error"
                      startIcon={<DeleteOutlineIcon />}
                      onClick={() =>
                        setDocToDelete({
                          id: doc.id,
                          label: doc.title.trim() || `Documento ${index + 1}`,
                        })
                      }
                      sx={{ textTransform: "none", borderRadius: 2 }}
                    >
                      Quitar
                    </Button>
                  </Box>

                  <TextField
                    fullWidth
                    label="Institución y referencia"
                    value={doc.institutionRef}
                    onChange={(e) =>
                      handleDocFieldChange(
                        doc.id,
                        "institutionRef",
                        e.target.value
                      )
                    }
                    error={Boolean(docErrors?.institutionRef)}
                    helperText={docErrors?.institutionRef}
                  />

                  <TextField
                    fullWidth
                    label="Título"
                    value={doc.title}
                    onChange={(e) =>
                      handleDocFieldChange(doc.id, "title", e.target.value)
                    }
                    error={Boolean(docErrors?.title)}
                    helperText={docErrors?.title}
                  />

                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    label="Descripción"
                    value={doc.description}
                    onChange={(e) =>
                      handleDocFieldChange(
                        doc.id,
                        "description",
                        e.target.value
                      )
                    }
                    error={Boolean(docErrors?.description)}
                    helperText={docErrors?.description}
                  />

                  <TextField
                    fullWidth
                    label="Vigencia"
                    value={doc.validity}
                    onChange={(e) =>
                      handleDocFieldChange(doc.id, "validity", e.target.value)
                    }
                    error={Boolean(docErrors?.validity)}
                    helperText={docErrors?.validity}
                  />

                  <Box
                    sx={{
                      p: 1.5,
                      border: "1px solid",
                      borderColor: pdfError ? "error.main" : "divider",
                      borderRadius: 2,
                      bgcolor: "background.default",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        flexWrap: "wrap",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          minWidth: 0,
                          flex: 1,
                        }}
                      >
                        <Box
                          sx={{
                            width: 56,
                            height: 76,
                            borderRadius: 1,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.paper",
                            overflow: "hidden",
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {isProcessing ? (
                            <CircularProgress size={22} />
                          ) : (doc.thumbnail.previewUrl || fallbackThumbs[doc.id]) ? (
                            <Box
                              component="img"
                              src={doc.thumbnail.previewUrl || fallbackThumbs[doc.id]}
                              alt={`Miniatura ${doc.title || doc.pdf.fileName}`}
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <PictureAsPdfOutlinedIcon color="action" />
                          )}
                        </Box>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            noWrap
                            title={doc.pdf.fileName || "Sin archivo PDF"}
                          >
                            {doc.pdf.fileName || "Ningún PDF seleccionado"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {hasPdf ? "Documento PDF" : "Formato PDF · Máx. 15 MB"}
                          </Typography>
                          {hasPdf ? (
                            <Box sx={{ mt: 0.25 }}>
                              <Button
                                size="small"
                                variant="text"
                                endIcon={
                                  <OpenInNewRoundedIcon
                                    sx={{ fontSize: 15 }}
                                  />
                                }
                                onClick={() => handlePreviewPdf(doc)}
                                sx={{
                                  p: 0,
                                  minWidth: "auto",
                                  textTransform: "none",
                                  fontWeight: 600,
                                  fontSize: "0.78rem",
                                }}
                              >
                                Ver PDF
                              </Button>
                            </Box>
                          ) : null}
                        </Box>
                      </Box>

                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<UploadRoundedIcon />}
                        disabled={isProcessing}
                        onClick={() => handlePickPdf(doc.id)}
                        sx={{
                          textTransform: "none",
                          borderRadius: 2,
                          flexShrink: 0,
                        }}
                      >
                        {hasPdf ? "Reemplazar PDF" : "Subir PDF"}
                      </Button>

                      <input
                        ref={(el) => {
                          fileInputsRef.current[doc.id] = el;
                        }}
                        type="file"
                        accept="application/pdf,.pdf"
                        hidden
                        onChange={(e) => handlePdfChange(doc.id, e)}
                      />
                    </Box>

                    {pdfError ? (
                      <FormHelperText error sx={{ mt: 1 }}>
                        {pdfError}
                      </FormHelperText>
                    ) : null}
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Dialog
        open={Boolean(docToDelete)}
        onClose={() => setDocToDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={700}>Quitar documento</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas quitar{" "}
            <strong>{docToDelete?.label}</strong>?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setDocToDelete(null)}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            Cancelar
          </Button>
          <Button
            color="error"
            variant="contained"
            disableElevation
            onClick={handleConfirmDelete}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            Quitar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
