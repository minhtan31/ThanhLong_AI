import { Box, Card, CardContent, Stack, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import DatasetIcon from "@mui/icons-material/Dataset";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EcoIcon from "@mui/icons-material/Spa";

import type { PredictionSummary } from "../types/prediction";

interface ResultSummaryProps {
  summary: PredictionSummary;
}

const ResultSummary = ({ summary }: ResultSummaryProps) => {
  const theme = useTheme();

  const items = [
    {
      label: "Tổng số quả",
      value: summary.total,
      icon: <DatasetIcon />,
      color: theme.palette.primary.main,
      bg: "linear-gradient(135deg, rgba(15,118,110,0.15), rgba(45,212,191,0.10))",
    },
    {
      label: "Defective",
      value: summary.defective,
      icon: <WarningAmberIcon />,
      color: theme.palette.error.main,
      bg: "linear-gradient(135deg, rgba(239,68,68,0.16), rgba(254,226,226,0.55))",
    },
    {
      label: "Fresh",
      value: summary.fresh,
      icon: <CheckCircleIcon />,
      color: theme.palette.success.main,
      bg: "linear-gradient(135deg, rgba(34,197,94,0.16), rgba(220,252,231,0.70))",
    },
    {
      label: "Immature",
      value: summary.immature,
      icon: <EcoIcon />,
      color: theme.palette.warning.main,
      bg: "linear-gradient(135deg, rgba(245,158,11,0.17), rgba(254,243,199,0.70))",
    },
  ];

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Thống kê kết quả
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },
          gap: 2,
        }}
      >
        {items.map((item) => (
          <Card
            key={item.label}
            sx={{
              boxShadow: "none",
              background: item.bg,
              transition: "0.2s ease",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: `0 18px 40px ${alpha(item.color, 0.14)}`,
              },
            }}
          >
            <CardContent sx={{ p: 2.4 }}>
              <Stack spacing={2}>
                <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: 3,
                      display: "grid",
                      placeItems: "center",
                      color: item.color,
                      bgcolor: alpha(item.color, 0.13),
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </Box>

                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 950,
                      color: item.color,
                    }}
                  >
                    {item.value}
                  </Typography>
                </Stack>

                <Box>
                  <Typography sx={{ fontWeight: 900 }}>{item.label}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Số lượng phát hiện từ ảnh đầu vào
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};

export default ResultSummary;