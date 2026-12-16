import { Box, Container, Grid, Typography } from "@mui/material";
import DocumentCard, { type DocumentCardProps } from "../cards/DocumentCard";

export type DocumentSectionItem = DocumentCardProps & {
  id: number | string;
};

type DocumentsSectionProps = {
  title: string;
  items: DocumentSectionItem[];
  backgroundColor?: string;
};

const DocumentsSection = ({
  title,
  items,
  backgroundColor = "transparent",
}: DocumentsSectionProps) => {
  if (!items.length) {
    return null;
  }

  return (
    <Box bgcolor={backgroundColor} py={{ xs: 6, md: 8 }}>
      <Container>
        <Typography
          variant="h4"
          fontWeight="bold"
          color="text.primary"
          textAlign="center"
          sx={{ mb: 4.5 }}
        >
          {title}
        </Typography>

        <Grid container spacing={3.5} alignItems="stretch">
          {items.map((item) => (
            <Grid item key={item.id} xs={12} md={6}>
              <DocumentCard
                institutionRef={item.institutionRef}
                title={item.title}
                description={item.description}
                validity={item.validity}
                pdfUrl={item.pdfUrl}
                thumbnailUrl={item.thumbnailUrl}
              />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default DocumentsSection;
