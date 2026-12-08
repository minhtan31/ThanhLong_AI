import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import DeleteSweepRoundedIcon from "@mui/icons-material/DeleteSweepRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import ImageSearchRoundedIcon from "@mui/icons-material/ImageSearchRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";

import { resolveResultImageUrl } from "../api/axiosClient";
import type { DetectionHistoryItem } from "../types/prediction";

interface DetectionHistoryProps {
  items: DetectionHistoryItem[];
  onOpen: (item: DetectionHistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date(value));

const DetectionHistory = ({
  items,
  onOpen,
  onDelete,
  onClear,
}: DetectionHistoryProps) => {
  const theme = useTheme();

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mb: 3, justifyContent: "space-between", alignItems: { sm: "center" } }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3,
                display: "grid",
                placeItems: "center",
                color: "primary.main",
                bgcolor: alpha(theme.palette.primary.main, 0.11),
              }}
            >
              <HistoryRoundedIcon />
            </Box>
            <Box>
              <Typography variant="h5">Lịch sử kiểm tra</Typography>
              <Typography color="text.secondary">
                {items.length} bản ghi trên trình duyệt này.
              </Typography>
            </Box>
          </Stack>

          {items.length > 0 && (
            <Button
              color="error"
              variant="outlined"
              startIcon={<DeleteSweepRoundedIcon />}
              onClick={onClear}
            >
              Xóa tất cả
            </Button>
          )}
        </Stack>

        {items.length === 0 ? (
          <Box
            sx={{
              minHeight: 300,
              borderRadius: 4,
              border: `1px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
              bgcolor: alpha(theme.palette.primary.main, 0.035),
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              p: 3,
            }}
          >
            <Stack spacing={1.5} sx={{ alignItems: "center", maxWidth: 440 }}>
              <ImageSearchRoundedIcon sx={{ fontSize: 54, color: "primary.main" }} />
              <Typography variant="h6">Chưa có lịch sử kiểm tra</Typography>
              <Typography color="text.secondary">
                Các lần phân tích hoàn tất sẽ tự động xuất hiện tại đây.
              </Typography>
            </Stack>
          </Box>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(3, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            {items.map((item) => (
              <Card key={item.id} variant="outlined" sx={{ boxShadow: "none", overflow: "hidden" }}>
                <Box
                  component="img"
                  src={resolveResultImageUrl(item.result.image_url)}
                  alt={`Kết quả của ${item.fileName}`}
                  loading="lazy"
                  sx={{ width: "100%", height: 190, objectFit: "contain", bgcolor: "#071815" }}
                />
                <CardContent sx={{ p: 2 }}>
                  <Stack spacing={1.5}>
                    <Box>
                      <Typography noWrap sx={{ fontWeight: 700 }} title={item.fileName}>
                        {item.fileName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(item.createdAt)}
                        {item.source !== "camera" && ` · ${(item.fileSize / 1024 / 1024).toFixed(2)} MB`}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", rowGap: 0.75 }}>
                      {item.source === "camera" && <Chip size="small" label="Camera" variant="outlined" />}
                      <Chip size="small" label={`${item.result.summary.total} quả`} color="primary" />
                      <Chip size="small" label={`${item.result.summary.defective} lỗi`} color="error" variant="outlined" />
                      <Chip size="small" label={`${item.result.summary.fresh} tươi`} color="success" variant="outlined" />
                      <Chip size="small" label={`${item.result.summary.immature} non`} color="warning" variant="outlined" />
                    </Stack>

                    <Stack direction="row" spacing={1}>
                      <Button
                        fullWidth
                        size="small"
                        variant="contained"
                        startIcon={<OpenInNewRoundedIcon />}
                        onClick={() => onOpen(item)}
                      >
                        Xem kết quả
                      </Button>
                      <Tooltip title="Xóa mục này">
                        <IconButton color="error" onClick={() => onDelete(item.id)} aria-label={`Xóa ${item.fileName}`}>
                          <DeleteOutlineRoundedIcon />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default DetectionHistory;
