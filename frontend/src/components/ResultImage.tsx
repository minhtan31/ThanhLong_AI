import { Box, Card, CardContent, Chip, Stack, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import ImageSearchIcon from "@mui/icons-material/ImageSearch";
import CenterFocusStrongIcon from "@mui/icons-material/CenterFocusStrong";

interface ResultImageProps {
  imageUrl?: string;
}

const ResultImage = ({ imageUrl }: ResultImageProps) => {
  const theme = useTheme();
  const legend = [
    { label: "Hư / lỗi", color: theme.palette.error.main },
    { label: "Tươi", color: theme.palette.success.main },
    { label: "Non", color: theme.palette.warning.main },
  ];

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
          <Box>
            <Typography variant="h5">Ảnh kết quả nhận diện</Typography>
            <Typography color="text.secondary">
              Khung nhận diện được vẽ trực tiếp trên ảnh gốc theo tọa độ YOLO trả về.
            </Typography>
          </Box>

          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 3,
              display: { xs: "none", sm: "grid" },
              placeItems: "center",
              color: "primary.main",
              bgcolor: alpha(theme.palette.primary.main, 0.11),
            }}
          >
            <CenterFocusStrongIcon />
          </Box>
        </Stack>

        {imageUrl && (
          <Stack direction="row" spacing={1} sx={{ mb: 1.5, flexWrap: "wrap", rowGap: 1 }} aria-label="Chú thích màu khung nhận diện">
            {legend.map((item) => (
              <Chip
                key={item.label}
                size="small"
                label={item.label}
                icon={<Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: `${item.color} !important` }} />}
                sx={{ bgcolor: alpha(item.color, 0.1), color: item.color, border: `1px solid ${alpha(item.color, 0.25)}` }}
              />
            ))}
          </Stack>
        )}

        {imageUrl ? (
          <Box
            sx={{
              p: 1,
              borderRadius: 5,
              background:
                "linear-gradient(135deg, rgba(15,118,110,0.32), rgba(20,184,166,0.18))",
            }}
          >
            <Box
              sx={{
                borderRadius: 4,
                overflow: "hidden",
                bgcolor: "#061716",
                border: "1px solid rgba(255,255,255,0.18)",
              }}
            >
              <Box
                component="img"
                src={imageUrl}
                alt="Kết quả nhận diện"
                sx={{
                  width: "100%",
                  maxHeight: 610,
                  objectFit: "contain",
                  bgcolor: "#061716",
                }}
              />
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              minHeight: 360,
              borderRadius: 5,
              border: `1px dashed ${alpha(theme.palette.primary.main, 0.34)}`,
              background: `linear-gradient(145deg, ${alpha(
                theme.palette.primary.main,
                0.065
              )}, ${alpha(theme.palette.success.main, 0.04)})`,
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              px: 3,
            }}
          >
            <Stack spacing={1.6} sx={{ alignItems: "center" }}>
              <Box
                sx={{
                  width: 82,
                  height: 82,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: "primary.main",
                }}
              >
                <ImageSearchIcon sx={{ fontSize: 42 }} />
              </Box>

              <Typography variant="h6">Chưa có ảnh kết quả</Typography>

              <Typography color="text.secondary" sx={{ maxWidth: 440 }}>
                Sau khi bạn tải lên và phân tích ảnh, kết quả nhận diện sẽ hiển thị tại đây.
              </Typography>
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ResultImage;
