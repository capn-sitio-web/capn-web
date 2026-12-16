import { useEffect, useState } from "react";
import {
  Box,
  Chip,
  Container,
  Dialog,
  Divider,
  Grid,
  IconButton,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import FullscreenRoundedIcon from "@mui/icons-material/FullscreenRounded";
import { Link as RouterLink, useParams } from "react-router-dom";
import { ROUTES } from "../../app/routes";
import { capnColors } from "../config/theme";
import CardPageSkeleton from "../components/skeletons/CardPageSkeleton";
import { useNewsDetail } from "../services/news/useNewsDetail";
import { useServiceDetail } from "../services/services/useServiceDetail";

type ContentDetailPageProps = {
  type: "news" | "service";
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/\s+on\w+\s*=\s*(['"])(.*?)\1/gi, "")
    .replace(/\s+style\s*=\s*(['"])(.*?)\1/gi, "")
    .replace(/\s+class\s*=\s*(['"])(.*?)\1/gi, "");
}

function normalizeContent(content: string, type: "news" | "service"): string {
  if (type === "news") {
    return escapeHtml(content).replace(/\n/g, "<br />");
  }
  const sanitized = sanitizeHtml(content);
  return sanitized.replace(/\n/g, "<br />");
}

const ContentDetailPage = ({ type }: ContentDetailPageProps) => {
  const { idnoticia, slug } = useParams();
  const parsedNewsId = idnoticia ? Number(idnoticia) : null;

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedImageIndex(0);
  }, [type, idnoticia, slug]);

  const newsQuery = useNewsDetail(
    type === "news" && Number.isFinite(parsedNewsId) ? parsedNewsId : null
  );

  const serviceQuery = useServiceDetail(type === "service" ? slug ?? null : null);

  const data = type === "news" ? newsQuery.data : serviceQuery.data;
  const loading = type === "news" ? newsQuery.loading : serviceQuery.loading;
  const error = type === "news" ? newsQuery.error : serviceQuery.error;

  const backTo = type === "news" ? ROUTES.NEWS : ROUTES.SERVICES;
  const backLabel = type === "news" ? "Volver a noticias" : "Volver a servicios";
  const sectionLabel = type === "news" ? "Noticias" : "Servicios";
  const errorMessage =
    type === "news"
      ? "No se pudo cargar la noticia solicitada."
      : "No se pudo cargar el detalle del servicio.";

  if (loading) {
    return <CardPageSkeleton />;
  }

  if (error || !data) {
    return (
      <Box py={8} textAlign="center">
        <Typography color="error">{errorMessage}</Typography>
      </Box>
    );
  }

  const galleryImages = data.gallery ?? [];
  const hasGallery = galleryImages.length > 0;
  const safeIndex =
    selectedImageIndex < galleryImages.length ? selectedImageIndex : 0;
  const activeGalleryImage = galleryImages[safeIndex] ?? "";

  const handlePrevImage = () => {
    if (!galleryImages.length) return;
    setSelectedImageIndex((prev) =>
      prev === 0 ? galleryImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    if (!galleryImages.length) return;
    setSelectedImageIndex((prev) =>
      prev === galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <Box sx={{ bgcolor: capnColors.surface, pb: { xs: 6, md: 9 } }}>
      <Container maxWidth="lg">
        {/* Barra superior: Volver + Breadcrumb */}
        <Box
          sx={{
            pt: { xs: 2.5, md: 3 },
            pb: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Link
            component={RouterLink}
            to={backTo}
            underline="hover"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              color: capnColors.primary,
              fontWeight: 600,
              fontSize: "0.9rem",
            }}
          >
            <ArrowBackRoundedIcon sx={{ fontSize: 18 }} />
            {backLabel}
          </Link>

          <Typography
            variant="caption"
            sx={{
              color: capnColors.textSecondary,
              display: { xs: "none", sm: "block" },
              fontSize: "0.82rem",
            }}
          >
            {sectionLabel} / {type === "service" ? data.title : data.category || data.title}
          </Typography>
        </Box>

        {/* Hero Banner redondeado */}
        <Box
          sx={{
            position: "relative",
            borderRadius: 4,
            overflow: "hidden",
            minHeight: { xs: 230, sm: 270, md: 300 },
            display: "flex",
            alignItems: "center",
            backgroundImage: data.image ? `url(${data.image})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundColor: "#063247",
            boxShadow: "0 12px 32px rgba(15, 23, 42, 0.10)",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(90deg, #063247 0%, rgba(6, 50, 71, 0.94) 45%, rgba(6, 50, 71, 0.42) 100%)",
            }}
          />

          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              p: { xs: 3, sm: 4.5, md: 5.5 },
              maxWidth: 720,
              textAlign: "left",
            }}
          >
            {(data.category || data.date) && (
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.5}
                flexWrap="wrap"
                sx={{ mb: 2 }}
              >
                {data.category && (
                  <Chip
                    label={data.category}
                    size="small"
                    sx={{
                      bgcolor: "#BAE6FD",
                      color: "#063247",
                      fontWeight: 700,
                      px: 0.5,
                    }}
                  />
                )}
                {data.date && (
                  <Typography
                    variant="body2"
                    sx={{ color: "rgba(255, 255, 255, 0.85)" }}
                  >
                    {data.date}
                  </Typography>
                )}
              </Stack>
            )}

            <Typography
              variant="h3"
              sx={{
                color: "#FFFFFF",
                fontWeight: 800,
                lineHeight: 1.18,
                fontSize: {
                  xs: "1.55rem",
                  sm: "2.05rem",
                  md: "2.45rem",
                },
              }}
            >
              {data.title}
            </Typography>
          </Box>
        </Box>

        {/* Cuerpo principal: Galería lateral + Contenido */}
        <Box sx={{ mt: { xs: 4, md: 5 } }}>
          <Grid container spacing={{ xs: 4, md: 5 }} alignItems="flex-start">
            {hasGallery && (
              <Grid item xs={12} md={4.5}>
                {/* Imagen principal de galería */}
                <Box
                  onClick={() => setLightboxOpen(true)}
                  sx={{
                    position: "relative",
                    aspectRatio: "4 / 3",
                    borderRadius: 3,
                    overflow: "hidden",
                    cursor: "pointer",
                    bgcolor: capnColors.background,
                    border: `1px solid ${capnColors.border}`,
                    boxShadow: "0 6px 18px rgba(15, 23, 42, 0.08)",
                  }}
                >
                  <Box
                    component="img"
                    src={activeGalleryImage}
                    alt={`${data.title} - fotografía ${safeIndex + 1}`}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />

                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 10,
                      left: 10,
                      px: 1.25,
                      py: 0.35,
                      borderRadius: 99,
                      bgcolor: "rgba(15, 23, 42, 0.72)",
                      color: "#FFFFFF",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    {safeIndex + 1} / {galleryImages.length}
                  </Box>

                  <IconButton
                    aria-label="Ampliar fotografía"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxOpen(true);
                    }}
                    sx={{
                      position: "absolute",
                      bottom: 10,
                      right: 10,
                      bgcolor: "rgba(15, 23, 42, 0.72)",
                      color: "#FFFFFF",
                      "&:hover": {
                        bgcolor: "rgba(15, 23, 42, 0.9)",
                      },
                    }}
                  >
                    <FullscreenRoundedIcon fontSize="small" />
                  </IconButton>
                </Box>

                {/* Miniaturas */}
                {galleryImages.length > 1 && (
                  <Box
                    sx={{
                      mt: 1.5,
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: 1.25,
                    }}
                  >
                    {galleryImages.map((img, idx) => {
                      const isSelected = idx === safeIndex;
                      return (
                        <Box
                          key={`${img}-${idx}`}
                          onClick={() => setSelectedImageIndex(idx)}
                          sx={{
                            aspectRatio: "4 / 3",
                            borderRadius: 2,
                            overflow: "hidden",
                            cursor: "pointer",
                            border: "2px solid",
                            borderColor: isSelected
                              ? capnColors.primary
                              : capnColors.border,
                            opacity: isSelected ? 1 : 0.78,
                            transition: "all 0.15s ease",
                            "&:hover": {
                              opacity: 1,
                              borderColor: capnColors.primary,
                            },
                          }}
                        >
                          <Box
                            component="img"
                            src={img}
                            alt={`Miniatura ${idx + 1}`}
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Grid>
            )}

            {/* Contenido */}
            <Grid
              item
              xs={12}
              md={hasGallery ? 7.5 : 10}
              sx={!hasGallery ? { mx: "auto" } : undefined}
            >
              <Box
                sx={{
                  textAlign: "left",
                  color: capnColors.textPrimary,
                  lineHeight: 1.85,
                  fontSize: "1.02rem",

                  "& p": {
                    marginTop: 0,
                    marginBottom: "1.1rem",
                  },

                  "& h2, & h3, & h4": {
                    fontWeight: 800,
                    color: capnColors.textPrimary,
                    marginTop: "1.5rem",
                    marginBottom: "0.75rem",
                    lineHeight: 1.3,
                  },

                  "& b, & strong": {
                    fontWeight: 700,
                  },

                  "& ul, & ol": {
                    paddingLeft: "1.5rem",
                    marginTop: "0.5rem",
                    marginBottom: "1.1rem",
                  },

                  "& li": {
                    marginBottom: "0.45rem",
                  },

                  "& div": {
                    marginBottom: "0.5rem",
                  },
                }}
                dangerouslySetInnerHTML={{
                  __html: normalizeContent(data.content, type),
                }}
              />

              {hasGallery && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={() => setLightboxOpen(true)}
                    sx={{
                      color: capnColors.primary,
                      fontWeight: 700,
                      fontSize: "0.9rem",
                    }}
                  >
                    Ver fotografías ({galleryImages.length})
                  </Link>
                </>
              )}
            </Grid>
          </Grid>
        </Box>
      </Container>

      {/* Lightbox para ampliar fotografías */}
      <Dialog
        open={lightboxOpen && hasGallery}
        onClose={() => setLightboxOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#0F172A",
            borderRadius: 3,
            overflow: "hidden",
          },
        }}
      >
        <Box sx={{ position: "relative", p: { xs: 1, sm: 2 } }}>
          <IconButton
            aria-label="Cerrar"
            onClick={() => setLightboxOpen(false)}
            sx={{
              position: "absolute",
              top: 12,
              right: 12,
              zIndex: 2,
              bgcolor: "rgba(15, 23, 42, 0.72)",
              color: "#FFFFFF",
              "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
            }}
          >
            <CloseRoundedIcon />
          </IconButton>

          {galleryImages.length > 1 && (
            <>
              <IconButton
                aria-label="Fotografía anterior"
                onClick={handlePrevImage}
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: 12,
                  transform: "translateY(-50%)",
                  zIndex: 2,
                  bgcolor: "rgba(15, 23, 42, 0.72)",
                  color: "#FFFFFF",
                  "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
                }}
              >
                <ChevronLeftRoundedIcon />
              </IconButton>

              <IconButton
                aria-label="Siguiente fotografía"
                onClick={handleNextImage}
                sx={{
                  position: "absolute",
                  top: "50%",
                  right: 12,
                  transform: "translateY(-50%)",
                  zIndex: 2,
                  bgcolor: "rgba(15, 23, 42, 0.72)",
                  color: "#FFFFFF",
                  "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
                }}
              >
                <ChevronRightRoundedIcon />
              </IconButton>
            </>
          )}

          <Box
            component="img"
            src={activeGalleryImage}
            alt={`${data.title} - fotografía ${safeIndex + 1}`}
            sx={{
              width: "100%",
              maxHeight: "75vh",
              objectFit: "contain",
              display: "block",
              mx: "auto",
            }}
          />

          <Typography
            variant="caption"
            sx={{
              display: "block",
              textAlign: "center",
              color: "rgba(255,255,255,0.8)",
              mt: 1,
            }}
          >
            {safeIndex + 1} / {galleryImages.length}
          </Typography>
        </Box>
      </Dialog>
    </Box>
  );
};

export default ContentDetailPage;