import { useEffect, useRef, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Container, Skeleton, Snackbar, Stack, Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import GppGoodRoundedIcon from "@mui/icons-material/GppGoodRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import TrackChangesRoundedIcon from "@mui/icons-material/TrackChangesRounded";
import dragonFruitHero from "../assets/dragon-fruit-hero.webp";

import { resolveResultImageUrl } from "../api/axiosClient";
import AppHeader, { type AppMode } from "../components/AppHeader";
import DetectionHistory from "../components/DetectionHistory";
import DetectionTable from "../components/DetectionTable";
import ImageUploader from "../components/ImageUploader";
import RealtimeCamera from "../components/RealtimeCamera";
import ResultImage from "../components/ResultImage";
import ResultSummary from "../components/ResultSummary";
import { usePredictImage } from "../hooks/usePredictImage";
import type { DetectionHistoryItem } from "../types/prediction";
import { createHistoryItem, loadDetectionHistory, MAX_HISTORY_ITEMS, saveDetectionHistory } from "../utils/detectionHistory";

const getErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const err = error as { response?: { data?: { detail?: string; message?: string } } };
    return err.response?.data?.detail || err.response?.data?.message || "Không thể gửi yêu cầu đến máy chủ.";
  }
  if (error instanceof Error) return error.message;
  return "Đã xảy ra lỗi không mong muốn.";
};

const HomePage = () => {
  const [analysisMode, setAnalysisMode] = useState<AppMode>("overview");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [predictionResult, setPredictionResult] = useState<DetectionHistoryItem["result"] | null>(null);
  const [savedCameraResult, setSavedCameraResult] = useState<DetectionHistoryItem | null>(null);
  const [savedUpload, setSavedUpload] = useState<DetectionHistoryItem | null>(null);
  const [history, setHistory] = useState<DetectionHistoryItem[]>(loadDetectionHistory);
  const historyRef = useRef(history);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "info" });
  const predictMutation = usePredictImage();

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const resultImageUrl = predictionResult?.image_url
    ? resolveResultImageUrl(predictionResult.image_url)
    : undefined;
  const uploadedImage = savedUpload?.result.uploaded_image;
  const savedUploadPreview = uploadedImage
    ? resolveResultImageUrl(`/uploads/${encodeURIComponent(uploadedImage)}`)
    : null;

  const showSnackbar = (message: string, severity: "success" | "error" | "info") => {
    setSnackbar({ open: true, message, severity });
  };

  const updateHistory = (nextHistory: DetectionHistoryItem[]) => {
    if (!saveDetectionHistory(nextHistory)) {
      showSnackbar("Không thể cập nhật lịch sử. Hãy kiểm tra quyền và dung lượng lưu trữ của trình duyệt.", "error");
      return false;
    }
    historyRef.current = nextHistory;
    setHistory(nextHistory);
    return true;
  };

  const addHistoryItem = (item: DetectionHistoryItem, successMessage: string) => {
    const nextHistory = [item, ...historyRef.current].slice(0, MAX_HISTORY_ITEMS);
    if (updateHistory(nextHistory)) showSnackbar(successMessage, "success");
  };

  const handleFileSelect = (file: File) => {
    setSavedUpload(null);
    setPreviewUrl(URL.createObjectURL(file));
    setSelectedFile(file);
    setPredictionResult(null);
    predictMutation.reset();
  };

  const handleClear = () => {
    setSavedUpload(null);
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
    const submittedFile = selectedFile;
    predictMutation.mutate(submittedFile, {
      onSuccess: (data) => {
        setPredictionResult(data);
        addHistoryItem(createHistoryItem(submittedFile, data), "Phân tích hoàn tất và đã lưu vào lịch sử.");
      },
      onError: (error) => showSnackbar(getErrorMessage(error), "error"),
    });
  };

  const handleOpenHistory = (item: DetectionHistoryItem) => {
    if (item.source === "camera") {
      setSavedCameraResult(item);
      setAnalysisMode("camera");
      showSnackbar("Đang xem kết quả camera đã lưu.", "info");
      return;
    }

    setSelectedFile(null);
    setPreviewUrl(null);
    setSavedUpload(item);
    setPredictionResult(item.result);
    setAnalysisMode("image");
    predictMutation.reset();
    showSnackbar(`Đang xem kết quả đã lưu: ${item.fileName}`, "info");
  };

  const isLoading = predictMutation.isPending;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: { xs: 1.5, md: 2.5 },
        background: "radial-gradient(circle at 88% 4%, rgba(251,113,133,.14), transparent 24%), radial-gradient(circle at 5% 60%, rgba(134,239,172,.12), transparent 22%), linear-gradient(180deg, #F7FAFF 0%, #FFF8FA 100%)",
      }}
    >
      <Container maxWidth="xl">
        <AppHeader
          mode={analysisMode}
          historyCount={history.length}
          onModeChange={(mode) => {
            setSavedCameraResult(null);
            setAnalysisMode(mode);
          }}
        />

        {analysisMode === "overview" && (
          <Box sx={{ py: { xs: 4, md: 5 } }}>
            <Box
              sx={{
                mb: { xs: 3, md: 3.5 },
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1.15fr) minmax(320px, .85fr)" },
                gap: { xs: 1.5, lg: 6 },
                alignItems: "end",
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="overline" sx={{ color: "primary.main" }}>VÌ SAO CHỌN DRAGONVISION?</Typography>
                <Typography
                  variant="h4"
                  sx={{
                    mt: 0.7,
                    maxWidth: 760,
                    fontSize: "clamp(2rem, 3.8vw, 3.15rem)",
                    overflowWrap: "break-word",
                  }}
                >
                  Chất lượng dễ quan sát. Quyết định thêm tin cậy.
                </Typography>
              </Box>
              <Typography color="text.secondary" sx={{ minWidth: 0, maxWidth: 520, lineHeight: 1.75 }}>
                Biến một hình ảnh đơn giản thành thông tin chất lượng rõ ràng, giúp người trồng và người mua tự tin hơn trong mỗi lần kiểm tra.
              </Typography>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 2 }}>
              {[
                { icon: <GppGoodRoundedIcon />, title: "Tin cậy hơn", text: "Kết quả chất lượng bằng tiếng Việt giúp việc phân loại dễ hiểu và dễ kiểm tra.", color: "#E11D48" },
                { icon: <SpeedRoundedIcon />, title: "Kiểm tra nhanh hơn", text: "Phân tích ảnh tải lên hoặc khung hình camera bằng một quy trình đơn giản.", color: "#2563EB" },
                { icon: <TrackChangesRoundedIcon />, title: "Phân loại nhất quán", text: "Sử dụng cùng một mô hình AI và ngưỡng tin cậy cho mọi lần đánh giá.", color: "#16A34A" },
              ].map((item) => (
                <Stack key={item.title} direction="row" spacing={1.7} sx={{ p: { xs: 2.25, md: 2.7 }, borderRadius: 3.5, bgcolor: "rgba(255,255,255,.84)", border: "1px solid rgba(30,64,175,.09)", boxShadow: "0 14px 36px rgba(30,64,175,.06)" }}>
                  <Box sx={{ width: 46, height: 46, flexShrink: 0, borderRadius: 2.5, display: "grid", placeItems: "center", color: item.color, bgcolor: `${item.color}12` }}>{item.icon}</Box>
                  <Box>
                    <Typography variant="h6" sx={{ fontSize: 16.5 }}>{item.title}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6, lineHeight: 1.65 }}>{item.text}</Typography>
                  </Box>
                </Stack>
              ))}
            </Box>

            <Box
              sx={{
                mt: { xs: 4, md: 5 },
                p: { xs: 2.5, md: 3.5 },
                borderRadius: 4,
                color: "white",
                background: "linear-gradient(125deg, #162B57, #263F7B 58%, #593A63)",
                boxShadow: "0 22px 55px rgba(30,64,175,.16)",
              }}
            >
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 1.5 }}>
                {[
                  { value: "Dựa trên ảnh", label: "Kiểm tra trực quan không phá hủy" },
                  { value: "< 1 giây", label: "Mục tiêu thời gian suy luận" },
                  { value: "3 nhóm", label: "Tươi · Non · Hư/lỗi" },
                  { value: `${history.length} bản ghi`, label: "Lịch sử kiểm tra cục bộ" },
                ].map((item) => (
                  <Box key={item.label} sx={{ p: { xs: 1.75, sm: 2.25 }, borderRadius: 3, textAlign: "center", bgcolor: "rgba(255,255,255,.075)", border: "1px solid rgba(255,255,255,.14)" }}>
                    <Typography sx={{ color: "#FDA4AF", fontSize: { xs: 18, sm: 23 }, fontWeight: 800, letterSpacing: "-.025em" }}>{item.value}</Typography>
                    <Typography variant="caption" sx={{ color: "rgba(255,255,255,.58)" }}>{item.label}</Typography>
                  </Box>
                ))}
              </Box>

              <Typography variant="overline" sx={{ display: "block", mt: 3, mb: 1.25, textAlign: "center", color: "rgba(255,255,255,.42)", letterSpacing: ".15em" }}>
                CÁC KHẢ NĂNG KIỂM TRA HIỆN TẠI
              </Typography>
              <Stack direction="row" spacing={1} sx={{ justifyContent: "center", flexWrap: "wrap", rowGap: 1 }}>
                {["Thanh long tươi", "Thanh long non", "Thanh long hư/lỗi", "Tải ảnh lên", "Camera trực tiếp", "Kết quả tiếng Việt"].map((label) => (
                  <Box key={label} sx={{ px: 1.6, py: 0.7, borderRadius: 99, fontSize: 12, fontWeight: 800, color: "rgba(255,255,255,.72)", border: "1px solid rgba(255,255,255,.18)", bgcolor: "rgba(255,255,255,.045)" }}>
                    {label}
                  </Box>
                ))}
              </Stack>
            </Box>

            <Box
              sx={{
                mt: { xs: 4, md: 6 },
                display: "grid",
                gridTemplateColumns: { xs: "1fr", lg: "minmax(0, .95fr) minmax(0, 1.05fr)" },
                gap: { xs: 3, lg: 6 },
                alignItems: "center",
              }}
            >
              <Box sx={{ position: "relative", minHeight: { xs: 380, sm: 460 }, borderRadius: 4, overflow: "hidden", bgcolor: "#12264F", border: "1px solid rgba(37,99,235,.18)", boxShadow: "0 22px 55px rgba(30,64,175,.14)" }}>
                <Box sx={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                  <Box sx={{ position: "relative", display: "grid", placeItems: "center", bgcolor: "#F7E9EE" }}>
                    <Typography sx={{ position: "absolute", top: 18, left: 18, px: 1.2, py: 0.6, borderRadius: 99, bgcolor: "white", fontSize: 12, fontWeight: 700 }}>Ảnh ban đầu</Typography>
                    <Box component="img" src={dragonFruitHero} alt="Ảnh thanh long ban đầu" sx={{ width: "78%", height: "76%", objectFit: "contain", filter: "drop-shadow(0 18px 18px rgba(100,20,40,.2))" }} />
                  </Box>
                  <Box sx={{ position: "relative", display: "grid", placeItems: "center", bgcolor: "#10294A", backgroundImage: "linear-gradient(rgba(134,239,172,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(134,239,172,.07) 1px, transparent 1px)", backgroundSize: "36px 36px" }}>
                    <Typography sx={{ position: "absolute", top: 18, left: 18, px: 1.2, py: 0.6, borderRadius: 99, color: "#052E16", bgcolor: "#86EFAC", fontSize: 12, fontWeight: 700 }}>Kết quả AI</Typography>
                    <Box component="img" src={dragonFruitHero} alt="Thanh long đã được AI phân tích" sx={{ width: "78%", height: "76%", objectFit: "contain", filter: "drop-shadow(0 18px 18px rgba(0,0,0,.28))" }} />
                    <Box sx={{ position: "absolute", inset: "15% 12%", border: "3px solid #4ADE80", borderRadius: 2 }} />
                    <Box sx={{ position: "absolute", left: "12%", top: "15%", px: 1, py: 0.45, color: "#052E16", bgcolor: "#4ADE80", fontSize: 11, fontWeight: 700 }}>TƯƠI · 96.4%</Box>
                  </Box>
                </Box>
                <Box sx={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, bgcolor: "white", transform: "translateX(-50%)" }} />
                <Box sx={{ position: "absolute", left: "50%", top: "50%", width: 44, height: 44, borderRadius: "50%", display: "grid", placeItems: "center", color: "primary.main", bgcolor: "white", fontWeight: 800, boxShadow: "0 8px 24px rgba(0,0,0,.2)", transform: "translate(-50%,-50%)" }}>↔</Box>
              </Box>

              <Box>
                <Typography variant="overline" sx={{ color: "primary.main" }}>CÁCH HỆ THỐNG HOẠT ĐỘNG</Typography>
                <Typography variant="h3" sx={{ mt: 0.7, fontSize: { xs: 34, md: 45 }, lineHeight: 1.07 }}>
                  Từ một hình ảnh đơn giản đến quyết định chất lượng rõ ràng hơn.
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 2, lineHeight: 1.8, maxWidth: 620 }}>
                  DragonVision chuyển các đặc điểm bên ngoài của quả thành kết quả có chú thích, giúp người dùng kiểm tra chất lượng nhanh và dễ hiểu hơn.
                </Typography>
                <Stack spacing={1.4} sx={{ mt: 2.5 }}>
                  {["Khung nhận diện cho biết chính xác vị trí từng quả được phát hiện.", "Nhãn tiếng Việt giúp kết quả dễ đọc và dễ trao đổi.", "Độ tin cậy và lịch sử giúp quá trình kiểm tra minh bạch hơn."].map((text) => (
                    <Stack key={text} direction="row" spacing={1.2} sx={{ alignItems: "flex-start" }}>
                      <CheckCircleRoundedIcon sx={{ mt: 0.1, color: "success.main", fontSize: 21 }} />
                      <Typography sx={{ lineHeight: 1.65 }}>{text}</Typography>
                    </Stack>
                  ))}
                </Stack>
                <Button variant="contained" endIcon={<ArrowForwardRoundedIcon />} onClick={() => setAnalysisMode("image")} sx={{ mt: 3 }}>
                  Thử phân tích ảnh
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        <Box sx={{ minWidth: 0, mt: analysisMode === "overview" ? 0 : 3 }}>
        {analysisMode === "image" && (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "430px minmax(0, 1fr)" }, gap: 2.5, alignItems: "start" }}>
            <Stack spacing={2.5} sx={{ position: { lg: "sticky" }, top: { lg: 24 } }}>
              <ImageUploader
                selectedFile={selectedFile}
                previewUrl={previewUrl ?? savedUploadPreview}
                savedUpload={savedUpload}
                isLoading={isLoading}
                onFileSelect={handleFileSelect}
                onClear={handleClear}
                onSubmit={handleSubmit}
                onError={(message) => showSnackbar(message, "error")}
              />
            </Stack>

            <Stack spacing={3}>
              {isLoading && (
                <Box>
                  <Alert severity="info" icon={<CircularProgress size={20} />} sx={{ mb: 2 }}>
                    YOLO11s đang phân tích ảnh. Vui lòng chờ...
                  </Alert>
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }, gap: 2, mb: 3 }}>
                    {[1, 2, 3, 4].map((item) => <Skeleton key={item} variant="rounded" height={128} sx={{ borderRadius: 4 }} />)}
                  </Box>
                  <Skeleton variant="rounded" height={420} sx={{ borderRadius: 5 }} />
                </Box>
              )}
              {predictMutation.isError && <Alert severity="error">{getErrorMessage(predictMutation.error)}</Alert>}
              {!isLoading && predictionResult && (
                <>
                  <ResultSummary summary={predictionResult.summary} />
                  <ResultImage imageUrl={resultImageUrl} />
                  <DetectionTable detections={predictionResult.detections} />
                </>
              )}
              {!isLoading && !predictionResult && <ResultImage />}
            </Stack>
          </Box>
        )}

        {analysisMode === "camera" && (
          <RealtimeCamera
            key={savedCameraResult?.id}
            savedResult={savedCameraResult?.result}
            onSaveResult={(item) => addHistoryItem(item, "Đã lưu kết quả camera vào lịch sử.")}
          />
        )}
        {analysisMode === "history" && (
          <DetectionHistory
            items={history}
            onOpen={handleOpenHistory}
            onDelete={(id) => updateHistory(historyRef.current.filter((item) => item.id !== id))}
            onClear={() => {
              if (updateHistory([])) showSnackbar("Đã xóa toàn bộ lịch sử kiểm tra.", "info");
            }}
          />
        )}
        </Box>

      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%", borderRadius: 3 }}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default HomePage;
