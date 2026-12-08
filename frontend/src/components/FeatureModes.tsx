import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";

import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import ImageSearchRoundedIcon from "@mui/icons-material/ImageSearchRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import CenterFocusStrongRoundedIcon from "@mui/icons-material/CenterFocusStrongRounded";

interface FeatureModesProps {
  onUploadClick: () => void;
}

const FeatureModes = ({
  onUploadClick,
}: FeatureModesProps) => {
  const theme = useTheme();

  const features = [
    {
      title: "Phân tích hình ảnh",
      description:
        "Tải ảnh từ thiết bị và xem kết quả nhận diện, phân loại cùng thông tin chi tiết.",
      icon: <ImageSearchRoundedIcon />,
      color: "#176B57",
      softColor: "#E5F1ED",
      buttonText: "Chọn hình ảnh",
      active: true,
      chips: [
        {
          icon: <UploadFileRoundedIcon />,
          label: "Tải ảnh",
        },
        {
          icon: <CenterFocusStrongRoundedIcon />,
          label: "Khung nhận diện",
        },
      ],
    },

    {
      title: "Nhận diện trực tiếp",
      description:
        "Sử dụng camera để theo dõi và nhận diện quả thanh long theo từng khung hình.",
      icon: <CameraAltRoundedIcon />,
      color: "#D84F70",
      softColor: "#FBE8ED",
      buttonText: "Triển khai tiếp theo",
      active: false,
      chips: [
        {
          icon: <BoltRoundedIcon />,
          label: "Trực tiếp",
        },
        {
          icon: <TimelineRoundedIcon />,
          label: "Thống kê",
        },
      ],
    },

    {
      title: "Phân tích video",
      description:
        "Xử lý video đã quay, đánh dấu đối tượng và tổng hợp kết quả theo thời gian.",
      icon: <VideocamRoundedIcon />,
      color: "#B07A2A",
      softColor: "#FBF2E2",
      buttonText: "Đang phát triển",
      active: false,
      chips: [
        {
          icon: <VideocamRoundedIcon />,
          label: "Video",
        },
        {
          icon: <TimelineRoundedIcon />,
          label: "Theo thời gian",
        },
      ],
    },
  ];

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", md: "flex-end" },
        }}
      >
        <Box>
          <Typography
            variant="overline"
            sx={{
              color: "primary.main",
              fontWeight: 800,
              letterSpacing: "0.12em",
            }}
          >
            Chức năng hệ thống
          </Typography>

          <Typography
            variant="h4"
            sx={{ mt: 0.5 }}
          >
            Lựa chọn phương thức phân tích
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 1, maxWidth: 650 }}
          >
            Hiện tại hệ thống đã hoàn thiện chức năng phân tích ảnh.
            Những chức năng còn lại sẽ được bổ sung trong các giai đoạn tiếp theo.
          </Typography>
        </Box>

        <Chip
          label="Phiên bản thử nghiệm 1.0"
          variant="outlined"
          color="primary"
        />
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(3, minmax(0, 1fr))",
          },
          gap: 2.5,
        }}
      >
        {features.map((feature) => (
          <Card
            key={feature.title}
            sx={{
              position: "relative",
              overflow: "hidden",
              minHeight: 360,
              opacity: feature.active ? 1 : 0.72,
              transition:
                "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",

              "&:hover": {
                transform: feature.active
                  ? "translateY(-5px)"
                  : "none",
                boxShadow: feature.active
                  ? "0 20px 45px rgba(23,33,29,0.11)"
                  : undefined,
                borderColor: feature.active
                  ? alpha(feature.color, 0.32)
                  : undefined,
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(circle at 100% 0%, ${alpha(
                  feature.color,
                  0.12
                )}, transparent 42%)`,
                pointerEvents: "none",
              }}
            />

            {!feature.active && (
              <Chip
                label="Đang phát triển"
                size="small"
                sx={{
                  position: "absolute",
                  top: 18,
                  right: 18,
                  bgcolor: "#F0F2F1",
                  color: "text.secondary",
                }}
              />
            )}

            <CardContent
              sx={{
                position: "relative",
                p: 3.5,
                height: "100%",
              }}
            >
              <Stack
                spacing={3}
                sx={{ height: "100%" }}
              >
                <Box
                  sx={{
                    width: 62,
                    height: 62,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 4,
                    color: feature.color,
                    bgcolor: feature.softColor,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      "& svg": {
                        fontSize: 31,
                      },
                    }}
                  >
                    {feature.icon}
                  </Box>
                </Box>

                <Box sx={{ flexGrow: 1 }}>
                  <Typography
                    variant="h5"
                    sx={{ mb: 1.25 }}
                  >
                    {feature.title}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    sx={{
                      lineHeight: 1.7,
                      minHeight: 82,
                    }}
                  >
                    {feature.description}
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      mt: 2.5,
                      flexWrap: "wrap",
                      rowGap: 1,
                    }}
                  >
                    {feature.chips.map((chip) => (
                      <Chip
                        key={chip.label}
                        icon={chip.icon}
                        label={chip.label}
                        size="small"
                        sx={{
                          bgcolor: feature.softColor,
                          color: feature.color,

                          "& .MuiChip-icon": {
                            color: feature.color,
                          },
                        }}
                      />
                    ))}
                  </Stack>
                </Box>

                <Button
                  fullWidth
                  variant={
                    feature.active
                      ? "contained"
                      : "outlined"
                  }
                  disabled={!feature.active}
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={
                    feature.active
                      ? onUploadClick
                      : undefined
                  }
                  sx={
                    feature.active
                      ? {
                          bgcolor: feature.color,

                          "&:hover": {
                            bgcolor: theme.palette.primary.dark,
                          },
                        }
                      : undefined
                  }
                >
                  {feature.buttonText}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default FeatureModes;
