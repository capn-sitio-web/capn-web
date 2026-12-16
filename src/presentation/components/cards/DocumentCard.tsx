import { useEffect, useState } from "react";
import { Box, Button, Card, Stack, Typography } from "@mui/material";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import { capnColors } from "../../config/theme";
import { renderPdfFirstPageFromUrl } from "../../../admin/components/sectionDocuments/pdfThumbnail";

export type DocumentCardProps = {
  institutionRef: string;
  title: string;
  description: string;
  validity: string;
  pdfUrl: string;
  thumbnailUrl?: string;
};

const DocumentCard = ({
  institutionRef,
  title,
  description,
  validity,
  pdfUrl,
  thumbnailUrl,
}: DocumentCardProps) => {
  const [fallbackThumb, setFallbackThumb] = useState<string>("");

  useEffect(() => {
    let active = true;
    if (thumbnailUrl || !pdfUrl) {
      setFallbackThumb("");
      return;
    }

    renderPdfFirstPageFromUrl(pdfUrl)
      .then((dataUrl) => {
        if (active && dataUrl) setFallbackThumb(dataUrl);
      })
      .catch(() => {
        if (active) setFallbackThumb("");
      });

    return () => {
      active = false;
    };
  }, [thumbnailUrl, pdfUrl]);

  const effectiveThumb = thumbnailUrl || fallbackThumb;

  return (
    <Card
      variant="outlined"
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: 3,
        borderColor: capnColors.border,
        bgcolor: capnColors.surface,
        height: "100%",
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        gap: { xs: 2, sm: 2.5 },
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
      }}
    >
      <Box
        sx={{
          width: { xs: 110, sm: 132 },
          aspectRatio: "3 / 4",
          alignSelf: { xs: "center", sm: "flex-start" },
          flexShrink: 0,
          borderRadius: 1.5,
          border: `1px solid ${capnColors.border}`,
          bgcolor: capnColors.background,
          overflow: "hidden",
          display: "grid",
          placeItems: "center",
          boxShadow: "0 4px 12px rgba(15, 23, 42, 0.06)",
        }}
      >
        {effectiveThumb ? (
          <Box
            component="img"
            src={effectiveThumb}
            alt={title}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          <PictureAsPdfOutlinedIcon
            sx={{ fontSize: 40, color: capnColors.textSecondary }}
          />
        )}
      </Box>

      <Stack
        spacing={1}
        sx={{
          flex: 1,
          minWidth: 0,
          textAlign: "left",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: capnColors.primary,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {institutionRef}
        </Typography>

        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            color: capnColors.textPrimary,
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: capnColors.textSecondary,
            lineHeight: 1.6,
          }}
        >
          {description}
        </Typography>

        <Typography
          variant="caption"
          sx={{
            color: capnColors.textSecondary,
            fontWeight: 500,
            pt: 0.25,
          }}
        >
          {validity}
        </Typography>

        <Box
          sx={{
            mt: "auto !important",
            pt: 1.5,
          }}
        >
          <Button
            component="a"
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="contained"
            color="primary"
            disableElevation
            endIcon={<OpenInNewRoundedIcon sx={{ fontSize: 16 }} />}
            disabled={!pdfUrl}
            sx={{
              borderRadius: 2,
              px: 2,
              py: 0.85,
              fontSize: "0.875rem",
              color: "#FFFFFF",
              "&:hover": {
                color: "#FFFFFF",
              },
            }}
          >
            Ver certificado
          </Button>
        </Box>
      </Stack>
    </Card>
  );
};

export default DocumentCard;
