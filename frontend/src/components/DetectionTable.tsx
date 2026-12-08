import {
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";

import type {
  DetectionItem,
  DragonFruitClassName,
} from "../types/prediction";

interface DetectionTableProps {
  detections: DetectionItem[];
}

const getChipColor = (className: DragonFruitClassName) => {
  if (className === "defective") {
    return "error";
  }

  if (className === "fresh") {
    return "success";
  }

  if (className === "immature") {
    return "warning";
  }

  return "default";
};

const getProgressColor = (className: DragonFruitClassName) => {
  if (className === "defective") {
    return "error";
  }

  if (className === "fresh") {
    return "success";
  }

  if (className === "immature") {
    return "warning";
  }

  return "primary";
};

const getClassLabel = (className: DragonFruitClassName) => {
  if (className === "defective") return "Hư / lỗi";
  if (className === "fresh") return "Tươi";
  return "Non";
};

const DetectionTable = ({ detections }: DetectionTableProps) => {
  const theme = useTheme();

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ mb: 2, alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between" }}
        >
          <Box>
            <Typography variant="h5">Danh sách đối tượng phát hiện</Typography>
            <Typography color="text.secondary">
              Chi tiết từng quả thanh long được mô hình phát hiện trong ảnh.
            </Typography>
          </Box>

          <Chip
            label={`${detections.length} đối tượng`}
            color="primary"
            variant="outlined"
          />
        </Stack>

        {detections.length === 0 ? (
          <Box
            sx={{
              p: 4,
              borderRadius: 4,
              bgcolor: alpha(theme.palette.primary.main, 0.045),
              border: `1px solid ${alpha(theme.palette.primary.main, 0.10)}`,
              textAlign: "center",
            }}
          >
            <Typography sx={{ fontWeight: 800 }}>
              Không có đối tượng nào được phát hiện
            </Typography>
            <Typography color="text.secondary">
              Bạn có thể thử ảnh rõ hơn hoặc điều chỉnh ngưỡng độ tin cậy ở máy chủ nếu cần.
            </Typography>
          </Box>
        ) : (
          <TableContainer
            sx={{
              borderRadius: 4,
              border: "1px solid rgba(15, 118, 110, 0.12)",
              overflowX: "auto",
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell width={64}>#</TableCell>
                  <TableCell>Phân loại</TableCell>
                  <TableCell>Nhãn</TableCell>
                  <TableCell width={220}>Độ tin cậy</TableCell>
                  <TableCell>Khung tọa độ</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {detections.map((item, index) => (
                  <TableRow key={`${item.class_name}-${index}`} hover>
                    <TableCell>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          display: "grid",
                          placeItems: "center",
                          bgcolor: alpha(theme.palette.primary.main, 0.10),
                          color: "primary.main",
                          fontWeight: 700,
                        }}
                      >
                        {index + 1}
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={`${item.emoji} ${getClassLabel(item.class_name)}`}
                        color={getChipColor(item.class_name)}
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                          <Typography sx={{ fontWeight: 700 }}>
                            {item.label_vi}
                          </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.message}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Stack spacing={0.8}>
                        <Typography sx={{ fontWeight: 700 }}>
                          {item.confidence_percent.toFixed(2)}%
                        </Typography>

                        <LinearProgress
                          variant="determinate"
                          value={item.confidence_percent}
                          color={getProgressColor(item.class_name)}
                          sx={{
                            height: 8,
                            borderRadius: 999,
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                          }}
                        />
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Box
                        sx={{
                          display: "inline-block",
                          px: 1.2,
                          py: 0.8,
                          borderRadius: 2,
                          bgcolor: "#F8FAFC",
                          border: "1px solid rgba(15,23,42,0.08)",
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontFamily: "monospace" }}
                        >
                          x1: {item.bbox.x1}, y1: {item.bbox.y1}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontFamily: "monospace" }}
                        >
                          x2: {item.bbox.x2}, y2: {item.bbox.y2}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default DetectionTable;
