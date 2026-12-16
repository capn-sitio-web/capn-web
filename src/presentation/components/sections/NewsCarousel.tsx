import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Box, Typography, Button, Container, IconButton } from "@mui/material";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/swiper-bundle.css";
import { capnColors } from "../../config/theme";

interface NewsItem {
  id: number;
  title: string;
  date: string;
  description: string;
  image: string;
  imageAlt?: string;
  link: string;
}

interface NewsCarouselProps {
  news: NewsItem[];
}

const navButtonSx = {
  position: "absolute",
  top: "calc(50% - 20px)",
  transform: "translateY(-50%)",
  zIndex: 10,
  width: 44,
  height: 44,
  bgcolor: capnColors.surface,
  color: capnColors.primary,
  border: `1px solid ${capnColors.border}`,
  boxShadow: "0 4px 14px rgba(15, 23, 42, 0.14)",
  "&:hover": {
    bgcolor: capnColors.primaryLight,
    color: capnColors.primaryDark,
  },
} as const;

const NewsCarousel: React.FC<NewsCarouselProps> = ({ news }) => {
  const swiperRef = useRef<SwiperInstance | null>(null);

  if (news.length === 0) return null;

  return (
    <Box sx={{ py: 6 }}>
      <Container>
        <Box sx={{ position: "relative" }}>
          {news.length > 1 ? (
            <>
              <IconButton
                aria-label="Noticia anterior"
                onClick={() => swiperRef.current?.slidePrev()}
                sx={{
                  ...navButtonSx,
                  left: { xs: 8, md: -22 },
                }}
              >
                <ChevronLeftRoundedIcon fontSize="medium" />
              </IconButton>

              <IconButton
                aria-label="Siguiente noticia"
                onClick={() => swiperRef.current?.slideNext()}
                sx={{
                  ...navButtonSx,
                  right: { xs: 8, md: -22 },
                }}
              >
                <ChevronRightRoundedIcon fontSize="medium" />
              </IconButton>
            </>
          ) : null}

          <Swiper
            modules={[Pagination, Autoplay]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            pagination={{ clickable: true }}
            autoplay={{ delay: 7000, disableOnInteraction: false }}
            loop={news.length > 1}
            autoHeight={true}
            style={{ paddingBottom: "40px" }}
          >
          {news.map((item) => (
            <SwiperSlide key={item.id}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: "stretch",
                  borderRadius: 3,
                  overflow: "hidden",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  bgcolor: "#f9fbff",
                }}
              >
                {/* Text */}
                <Box
                  sx={{
                    p: 4,
                    textAlign:"start",
                  }}
                >
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {item.date}
                    </Typography>
                  </Box>
                  <Typography variant="h5" fontWeight="bold" color="text.primary" gutterBottom>
                    {item.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    {item.description}
                  </Typography>

                  <Button
                    component={Link}
                    to={item.link}
                    variant="contained"
                    sx={{
                      textTransform: "none",
                      color: "#FFFFFF",
                      "&:hover": {
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    Leer Noticia Completa
                  </Button>
                </Box>

                {/* Image */}
                <Box
                  component="img"
                  src={item.image}
                  alt={item.imageAlt ?? item.title}
                  sx={{
                    width: { xs: "100%", md: "50%" },
                    objectFit: "cover",
                    height: { xs: 250, md: "auto" },
                    borderRadius: { md: "0 12px 12px 0" },
                  }}
                />
              </Box>
            </SwiperSlide>
          ))}
          </Swiper>
        </Box>
      </Container>
    </Box>
  );
};

export default NewsCarousel;
