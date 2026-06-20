import { Box, Chip, Stack, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import AgricultureIcon from "@mui/icons-material/Agriculture";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import PsychologyIcon from "@mui/icons-material/Psychology";
import MemoryIcon from "@mui/icons-material/Memory";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import VerifiedIcon from "@mui/icons-material/Verified";

const AppHeader = () => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: { xs: 4, md: 6 },
        p: { xs: 3, sm: 4, md: 5.5 },
        mb: 4,
        color: "white",
        background:
          "linear-gradient(135deg, #052E2B 0%, #065F46 38%, #0F766E 68%, #14B8A6 100%)",
        boxShadow: "0 30px 80px rgba(15, 118, 110, 0.30)",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: 360,
          height: 360,
          borderRadius: "50%",
          right: -110,
          top: -150,
          background:
            "radial-gradient(circle, rgba(255,255,255,0.28), transparent 62%)",
        }}
      />

      <Box
        sx={{
          position: "absolute",
          width: 260,
          height: 260,
          borderRadius: "50%",
          left: "42%",
          bottom: -150,
          background:
            "radial-gradient(circle, rgba(134,239,172,0.20), transparent 68%)",
        }}
      />

      <Stack spacing={3.5} sx={{ position: "relative", zIndex: 1 }}>
        <Stack
          direction="row"
          spacing={1.2}
          sx={{
            flexWrap: "wrap",
            rowGap: 1.2,
          }}
        >
          <Chip
            icon={<AgricultureIcon />}
            label="Smart Agriculture"
            sx={{
              color: "white",
              bgcolor: alpha("#FFFFFF", 0.16),
              border: "1px solid rgba(255,255,255,0.18)",
              "& .MuiChip-icon": { color: "white" },
            }}
          />

          <Chip
            icon={<PsychologyIcon />}
            label="Computer Vision"
            sx={{
              color: "white",
              bgcolor: alpha("#FFFFFF", 0.16),
              border: "1px solid rgba(255,255,255,0.18)",
              "& .MuiChip-icon": { color: "white" },
            }}
          />

          <Chip
            icon={<MemoryIcon />}
            label="YOLO11s Model"
            sx={{
              color: "white",
              bgcolor: alpha("#FFFFFF", 0.16),
              border: "1px solid rgba(255,255,255,0.18)",
              "& .MuiChip-icon": { color: "white" },
            }}
          />
        </Stack>

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={4}
          sx={{ alignItems: { xs: "flex-start", md: "center" }, justifyContent: "space-between" }}
        >
          <Box sx={{ maxWidth: 860 }}>
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: 32, sm: 42, md: 58 },
                lineHeight: 1.02,
                mb: 2,
              }}
            >
              Dragon Fruit Quality Detection
            </Typography>

            <Typography
              variant="h6"
              sx={{
                maxWidth: 820,
                color: "rgba(255,255,255,0.84)",
                fontWeight: 500,
                lineHeight: 1.75,
                fontSize: { xs: 16, md: 19 },
              }}
            >
              Hệ thống ứng dụng YOLO11s để nhận diện và phân loại chất lượng quả
              thanh long theo 3 nhóm: hư/lỗi, tươi và non.
            </Typography>
          </Box>

          <Box
            sx={{
              width: { xs: 120, md: 150 },
              height: { xs: 120, md: 150 },
              borderRadius: 5,
              display: "grid",
              placeItems: "center",
              bgcolor: alpha("#FFFFFF", 0.14),
              border: "1px solid rgba(255,255,255,0.24)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22)",
              backdropFilter: "blur(12px)",
              flexShrink: 0,
            }}
          >
            <CameraAltIcon
              sx={{
                fontSize: { xs: 54, md: 72 },
                color: theme.palette.common.white,
              }}
            />
          </Box>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
            },
            gap: 1.5,
            maxWidth: 760,
          }}
        >
          {[
            {
              icon: <VerifiedIcon />,
              label: "Upload ảnh",
              value: "JPG / PNG / WEBP",
            },
            {
              icon: <AutoGraphIcon />,
              label: "Kết quả",
              value: "Box + Confidence",
            },
            {
              icon: <AgricultureIcon />,
              label: "Phân loại",
              value: "3 nhóm chất lượng",
            },
          ].map((item) => (
            <Box
              key={item.label}
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: alpha("#FFFFFF", 0.12),
                border: "1px solid rgba(255,255,255,0.16)",
              }}
            >
              <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
                <Box sx={{ color: "white", display: "flex" }}>
                  {item.icon}
                </Box>

                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "rgba(255,255,255,0.70)" }}
                  >
                    {item.label}
                  </Typography>
                  <Typography sx={{ fontWeight: 900 }}>{item.value}</Typography>
                </Box>
              </Stack>
            </Box>
          ))}
        </Box>
      </Stack>
    </Box>
  );
};

export default AppHeader;