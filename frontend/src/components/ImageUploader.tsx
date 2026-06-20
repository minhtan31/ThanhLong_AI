import { useRef, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Divider, Stack, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import RefreshIcon from "@mui/icons-material/Refresh";
import ImageSearchIcon from "@mui/icons-material/ImageSearch";
import PhotoCameraBackIcon from "@mui/icons-material/PhotoCameraBack";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";

interface ImageUploaderProps {
  selectedFile: File | null;
  previewUrl: string | null;
  isLoading: boolean;
  onFileSelect: (file: File) => void;
  onClear: () => void;
  onSubmit: () => void;
  onError: (message: string) => void;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

const ImageUploader = ({
  selectedFile,
  previewUrl,
  isLoading,
  onFileSelect,
  onClear,
  onSubmit,
  onError,
}: ImageUploaderProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const theme = useTheme();
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSelectFile = (file: File) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onError("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
      return;
    }

    if (file.size > MAX_SIZE) {
      onError("Ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn 10MB.");
      return;
    }

    onFileSelect(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    validateAndSelectFile(file);
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (!file) {
      return;
    }

    validateAndSelectFile(file);
  };

  const handleChooseFile = () => {
    inputRef.current?.click();
  };

  return (
    <Card
      sx={{
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at top right, rgba(20,184,166,0.12), transparent 32%)",
          pointerEvents: "none",
        }}
      />

      <CardContent sx={{ position: "relative", p: { xs: 2.5, md: 3 } }}>
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3,
                display: "grid",
                placeItems: "center",
                color: "primary.main",
                bgcolor: alpha(theme.palette.primary.main, 0.12),
              }}
            >
              <PhotoCameraBackIcon />
            </Box>

            <Box>
              <Typography variant="h5">Upload ảnh thanh long</Typography>
              <Typography color="text.secondary">
                Chọn ảnh để mô hình YOLO11s phân tích.
              </Typography>
            </Box>
          </Stack>

          <Box
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={handleChooseFile}
            sx={{
              minHeight: previewUrl ? 380 : 310,
              borderRadius: 5,
              border: `2px dashed ${
                isDragging
                  ? theme.palette.primary.main
                  : alpha(theme.palette.primary.main, 0.34)
              }`,
              background: previewUrl
                ? "#071B18"
                : `linear-gradient(145deg, ${alpha(
                    theme.palette.primary.main,
                    0.08
                  )}, ${alpha(theme.palette.success.main, 0.05)})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              overflow: "hidden",
              transition: "0.22s ease",
              boxShadow: isDragging
                ? `0 18px 45px ${alpha(theme.palette.primary.main, 0.18)}`
                : "none",
              "&:hover": {
                borderColor: theme.palette.primary.main,
                transform: "translateY(-2px)",
                boxShadow: `0 18px 45px ${alpha(
                  theme.palette.primary.main,
                  0.14
                )}`,
              },
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={handleInputChange}
            />

            {previewUrl ? (
              <Box
                component="img"
                src={previewUrl}
                alt="Preview"
                sx={{
                  width: "100%",
                  height: "100%",
                  maxHeight: 450,
                  objectFit: "contain",
                  p: 1.5,
                }}
              />
            ) : (
              <Stack spacing={2} sx={{ px: 3, textAlign: "center", alignItems: "center" }}>
                <Box
                  sx={{
                    width: 92,
                    height: 92,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    bgcolor: alpha(theme.palette.primary.main, 0.13),
                    color: "primary.main",
                    boxShadow: `0 16px 34px ${alpha(
                      theme.palette.primary.main,
                      0.16
                    )}`,
                  }}
                >
                  <CloudUploadIcon sx={{ fontSize: 46 }} />
                </Box>

                <Box>
                  <Typography variant="h6">Kéo thả ảnh vào đây</Typography>
                  <Typography color="text.secondary">
                    hoặc bấm để chọn ảnh từ máy tính
                  </Typography>
                </Box>

                <Button
                  variant="outlined"
                  startIcon={<AddPhotoAlternateIcon />}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleChooseFile();
                  }}
                >
                  Chọn ảnh
                </Button>
              </Stack>
            )}
          </Box>

          {selectedFile ? (
            <Box
              sx={{
                p: 2,
                borderRadius: 4,
                bgcolor: alpha(theme.palette.primary.main, 0.045),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.13)}`,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Ảnh đã chọn
              </Typography>
              <Typography sx={{ fontWeight: 900 }} noWrap>
                {selectedFile.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </Typography>
            </Box>
          ) : (
            <Alert severity="info" icon={<ImageSearchIcon />}>
              Nên chọn ảnh rõ nét, đủ sáng, quả thanh long không bị che khuất quá nhiều.
            </Alert>
          )}

          <Divider />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              startIcon={<AnalyticsIcon />}
              onClick={onSubmit}
              disabled={!selectedFile || isLoading}
            >
              {isLoading ? "Đang phân tích..." : "Phân tích ảnh"}
            </Button>

            <Button
              fullWidth
              variant="outlined"
              size="large"
              startIcon={<RefreshIcon />}
              onClick={onClear}
              disabled={isLoading}
            >
              Chọn ảnh khác
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ImageUploader;