import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CircularProgress,
  Container,
  Skeleton,
  Snackbar,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import ApiIcon from "@mui/icons-material/Api";

import { API_BASE_URL } from "../api/axiosClient";
import AppHeader from "../components/AppHeader";
import DetectionTable from "../components/DetectionTable";
import RealtimeCamera from "../components/RealtimeCamera";
import ImageUploader from "../components/ImageUploader";
import ResultImage from "../components/ResultImage";
import ResultSummary from "../components/ResultSummary";
import { usePredictImage } from "../hooks/usePredictImage";
import type { PredictionResponse } from "../types/prediction";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
const getErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const err = error as {
      response?: {
        data?: {
          detail?: string;
          message?: string;
        };
      };
    };

    return (
      err.response?.data?.detail ||
      err.response?.data?.message ||
      "Có lỗi xảy ra khi gọi API."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Có lỗi không xác định.";
};
type AnalysisMode = "image" | "camera";
const HomePage = () => {
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>("image");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [predictionResult, setPredictionResult] =
    useState<PredictionResponse | null>(null);

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({
    open: false,
    message: "",
    severity: "info",
  });

  const predictMutation = usePredictImage();

  const resultImageUrl = useMemo(() => {
    if (!predictionResult?.image_url) {
      return undefined;
    }

    if (predictionResult.image_url.startsWith("http")) {
      return predictionResult.image_url;
    }

    return `${API_BASE_URL}${predictionResult.image_url}`;
  }, [predictionResult]);

  const showSnackbar = (
    message: string,
    severity: "success" | "error" | "info"
  ) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleFileSelect = (file: File) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const nextPreviewUrl = URL.createObjectURL(file);

    setSelectedFile(file);
    setPreviewUrl(nextPreviewUrl);
    setPredictionResult(null);
  };

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(null);
    setPreviewUrl(null);
    setPredictionResult(null);
    predictMutation.reset();
  };

  const handleSubmit = () => {
    if (!selectedFile) {
      showSnackbar("Vui lòng chọn ảnh trước khi phân tích.", "error");
      return;
    }

    predictMutation.mutate(selectedFile, {
      onSuccess: (data) => {
        setPredictionResult(data);
        showSnackbar("Phân tích ảnh thành công.", "success");
      },
      onError: (error) => {
        showSnackbar(getErrorMessage(error), "error");
      },
    });
  };

  const isLoading = predictMutation.isPending;

  return (
    <Box sx={{ minHeight: "100vh", py: { xs: 2, md: 4 } }}>
      <Container maxWidth="xl">
        <AppHeader />
        <Card
  sx={{
    width: "100%",
    maxWidth: 560,
    mx: "auto",
    mb: 3,
    p: 1,
    borderRadius: 4,
  }}
>
  <ToggleButtonGroup
    value={analysisMode}
    exclusive
    fullWidth
    onChange={(
      _event,
      nextMode: AnalysisMode | null,
    ) => {
      if (nextMode) {
        setAnalysisMode(nextMode);
      }
    }}
    sx={{
      "& .MuiToggleButton-root": {
        minHeight: 58,
        fontSize: "1.1rem",
        border: 0,
        borderRadius: "12px !important",
        textTransform: "none",
        fontWeight: 800,
        color: "text.secondary",
      },

      "& .Mui-selected": {
        color: "#d10505 !important",
        bgcolor: "primary.main !important",
        boxShadow:
          "0 10px 24px rgba(15,118,110,0.22)",
      },
    }}
  >
    <ToggleButton value="image">
      <ImageOutlinedIcon sx={{ mr: 1 }} />
      Phân tích ảnh
    </ToggleButton>

    <ToggleButton value="camera">
      <VideocamOutlinedIcon sx={{ mr: 1 }} />
      Camera trực tiếp
    </ToggleButton>
  </ToggleButtonGroup>
</Card>
      
      {analysisMode === "image" ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "480px minmax(0, 1fr)",
            },
            gap: 3,
            alignItems: "start",
          }}
        >
          <Stack
            spacing={3}
            sx={{
              position: { lg: "sticky" },
              top: { lg: 24 },
            }}
          >
            <ImageUploader
              selectedFile={selectedFile}
              previewUrl={previewUrl}
              isLoading={isLoading}
              onFileSelect={handleFileSelect}
              onClear={handleClear}
              onSubmit={handleSubmit}
              onError={(message) => showSnackbar(message, "error")}
            />

            <Alert
              severity="info"
              icon={<ApiIcon />}
              sx={{ borderRadius: 4 }}
            >
              Backend FastAPI cần chạy trước ở cổng 8000. Kiểm tra nhanh bằng
              endpoint <strong>/health</strong> nếu frontend không gọi được API.
            </Alert>
          </Stack>

          <Stack spacing={3}>
            {isLoading && (
              <Box>
                <Alert
                  severity="info"
                  icon={<CircularProgress size={20} />}
                  sx={{ mb: 2, borderRadius: 4 }}
                >
                  Đang gửi ảnh đến FastAPI và chạy mô hình YOLO11s, vui lòng chờ...
                </Alert>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, 1fr)",
                      xl: "repeat(4, 1fr)",
                    },
                    gap: 2,
                    mb: 3,
                  }}
                >
                  {[1, 2, 3, 4].map((item) => (
                    <Skeleton
                      key={item}
                      variant="rounded"
                      height={128}
                      sx={{ borderRadius: 4 }}
                    />
                  ))}
                </Box>

                <Skeleton
                  variant="rounded"
                  height={420}
                  sx={{ borderRadius: 5 }}
                />
              </Box>
            )}

            {predictMutation.isError && (
              <Alert severity="error" sx={{ borderRadius: 4 }}>
                {getErrorMessage(predictMutation.error)}
              </Alert>
            )}

            {!isLoading && predictionResult ? (
              <>
                <ResultSummary summary={predictionResult.summary} />
                <ResultImage imageUrl={resultImageUrl} />
                <DetectionTable detections={predictionResult.detections} />
              </>
            ) : null}

            {!isLoading && !predictionResult ? <ResultImage /> : null}
          </Stack>
        </Box>
      ) : (
  <RealtimeCamera />
)}
        <Box sx={{ py: 4, textAlign: "center" }}>
          analysisMode === "camera" ? (
           
          <Stack spacing={0.5} sx={{ alignItems: "center" }}>
            <Typography variant="body2" color="text.secondary">
              Dragon Fruit Quality Detection · YOLO11s · FastAPI · React Vite
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Smart Agriculture AI Dashboard
            </Typography>
          </Stack>
        </Box>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() =>
          setSnackbar((prev) => ({
            ...prev,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%", borderRadius: 3 }}
          onClose={() =>
            setSnackbar((prev) => ({
              ...prev,
              open: false,
            }))
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default HomePage;