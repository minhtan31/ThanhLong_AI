import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  Typography,
}
from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import StopCircleOutlinedIcon from "@mui/icons-material/StopCircleOutlined";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import CenterFocusStrongOutlinedIcon from "@mui/icons-material/CenterFocusStrongOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";

import axiosClient, { resolveResultImageUrl } from "../api/axiosClient";

import ResultSummary from "./ResultSummary";
import DetectionTable from "./DetectionTable";

import type {
  DetectionHistoryItem,
  DetectionItem,
  FramePredictionResponse,
  PredictionSummary,
} from "../types/prediction";


const FRAME_DELAY_MS = 900;
const MAX_CAPTURE_WIDTH = 640;

const EMPTY_SUMMARY: PredictionSummary = {
  total: 0,
  defective: 0,
  fresh: 0,
  immature: 0,
};


const canvasToBlob = (
  canvas: HTMLCanvasElement,
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error(
              "Không thể chuyển khung hình camera thành ảnh.",
            ),
          );
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      0.82,
    );
  });
};


const getCameraErrorMessage = (
  error: unknown,
): string => {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError") {
      return "Quyền truy cập camera đã bị từ chối. Hãy cấp quyền trong trình duyệt rồi thử lại.";
    }

    if (error.name === "NotFoundError") {
      return "Không tìm thấy camera trên thiết bị này.";
    }

    if (error.name === "NotReadableError") {
      return "Camera đang được một ứng dụng khác sử dụng.";
    }

    if (error.name === "OverconstrainedError") {
      return "Camera không hỗ trợ cấu hình được yêu cầu.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Không thể khởi động camera.";
};


interface RealtimeCameraProps {
  onSaveResult: (item: DetectionHistoryItem) => void;
  savedResult?: DetectionHistoryItem["result"];
}

const RealtimeCamera = ({ onSaveResult, savedResult }: RealtimeCameraProps) => {
  const theme = useTheme();

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const streamRef =
    useRef<MediaStream | null>(null);

  const timerRef =
    useRef<number | null>(null);

  const sessionRef = useRef<AbortController | null>(null);
  const latestDetectionRef = useRef<Omit<DetectionHistoryItem, "id"> | null>(null);

  const [isCameraOn, setIsCameraOn] =
    useState(false);

  const [isProcessing, setIsProcessing] =
    useState(false);

  const [processedFrame, setProcessedFrame] =
    useState<string | null>(() => savedResult ? resolveResultImageUrl(savedResult.image_url) : null);

  const [summary, setSummary] =
    useState<PredictionSummary>(savedResult?.summary ?? EMPTY_SUMMARY);

  const [detections, setDetections] =
    useState<DetectionItem[]>(savedResult?.detections ?? []);

  const [latency, setLatency] =
    useState<number | null>(null);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);


  const stopCamera = useCallback(() => {
    sessionRef.current?.abort();
    sessionRef.current = null;
    latestDetectionRef.current = null;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => {
          track.stop();
        });

      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsCameraOn(false);
    setIsProcessing(false);
  }, []);

  const stopAndSave = () => {
    const snapshot = latestDetectionRef.current;
    stopCamera();
    if (snapshot) {
      onSaveResult({
        ...snapshot,
        id: `${Date.now()}-${crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)}`,
      });
    }
  };

  const captureAndPredict =
    useCallback(async (signal: AbortSignal) => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas) {
        return;
      }

      if (
        video.readyState <
          HTMLMediaElement.HAVE_CURRENT_DATA ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        return;
      }

      setIsProcessing(true);

      try {
        const scale = Math.min(
          1,
          MAX_CAPTURE_WIDTH / video.videoWidth,
        );

        const frameWidth = Math.round(
          video.videoWidth * scale,
        );

        const frameHeight = Math.round(
          video.videoHeight * scale,
        );

        canvas.width = frameWidth;
        canvas.height = frameHeight;

        const context =
          canvas.getContext("2d");

        if (!context) {
          throw new Error(
            "Trình duyệt này không hỗ trợ xử lý khung vẽ.",
          );
        }

        const capturedAt = new Date().toISOString();
        context.drawImage(
          video,
          0,
          0,
          frameWidth,
          frameHeight,
        );

        const frameBlob =
          await canvasToBlob(canvas);
        if (signal.aborted) return;

        const formData = new FormData();

        formData.append(
          "file",
          frameBlob,
          "camera-frame.jpg",
        );

        const startTime = performance.now();

        const response =
          await axiosClient.post<FramePredictionResponse>(
            "/predict/frame",
            formData,
            { signal },
          );

        const endTime = performance.now();

        if (signal.aborted) {
          return;
        }

        const base64Image =
          response.data.frame_base64.startsWith("data:")
            ? response.data.frame_base64
            : `data:image/jpeg;base64,${response.data.frame_base64}`;

        if (response.data.success && response.data.summary.total > 0) {
          latestDetectionRef.current = {
            source: "camera",
            fileName: "Khung hình camera",
            fileSize: frameBlob.size,
            createdAt: capturedAt,
            result: {
              image_url: base64Image,
              summary: response.data.summary,
              detections: response.data.detections,
            },
          };
        }

        setProcessedFrame(base64Image);
        setSummary(response.data.summary);
        setDetections(response.data.detections);

        setLatency(
          Math.round(endTime - startTime),
        );

        setErrorMessage(null);
      } catch (error) {
        if (signal.aborted) return;
        console.error(
          "Realtime prediction error:",
          error,
        );

        setErrorMessage(
          "Không thể gửi khung hình đến FastAPI. Hãy kiểm tra máy chủ và endpoint /predict/frame.",
        );
      } finally {
        if (!signal.aborted) setIsProcessing(false);
      }
    }, []);


  const startPredictionLoop =
    useCallback((signal: AbortSignal) => {
      const runLoop = async () => {
        if (signal.aborted) {
          return;
        }

        await captureAndPredict(signal);

        if (!signal.aborted) {
          timerRef.current =
            window.setTimeout(
              () => {
                void runLoop();
              },
              FRAME_DELAY_MS,
            );
        }
      };

      void runLoop();
    }, [captureAndPredict]);


  const startCamera = async () => {
    if (sessionRef.current) return;
    setErrorMessage(null);

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setErrorMessage(
        "Trình duyệt này không hỗ trợ truy cập camera.",
      );
      return;
    }

    const session = new AbortController();
    sessionRef.current = session;

    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: false,

          video: {
            width: {
              ideal: 1280,
            },

            height: {
              ideal: 720,
            },

            facingMode: {
              ideal: "environment",
            },
          },
        });

      if (session.signal.aborted) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      const video = videoRef.current;

      if (!video) {
        stream
          .getTracks()
          .forEach((track) => {
            track.stop();
          });

        throw new Error(
          "Không tìm thấy khu vực xem trước camera.",
        );
      }

      streamRef.current = stream;
      video.srcObject = stream;

      await video.play();
      if (session.signal.aborted) return;

      setIsCameraOn(true);
      setProcessedFrame(null);
      setSummary(EMPTY_SUMMARY);
      setDetections([]);
      setLatency(null);

      startPredictionLoop(session.signal);
    } catch (error) {
      if (session.signal.aborted) return;
      stopCamera();

      setErrorMessage(
        getCameraErrorMessage(error),
      );
    }
  };


  const resetResults = () => {
    setProcessedFrame(null);
    setSummary(EMPTY_SUMMARY);
    setDetections([]);
    setLatency(null);
    setErrorMessage(null);
  };


  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);


  return (
    <Stack spacing={3}>
      <Card>
        <CardContent
          sx={{
            p: {
              xs: 2.5,
              md: 3,
            },
          }}
        >
          <Stack spacing={3}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", md: "center" },
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center" }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    display: "grid",
                    placeItems: "center",
                    color: "primary.main",
                    bgcolor: alpha(
                      theme.palette.primary.main,
                      0.11,
                    ),
                  }}
                >
                  <VideocamOutlinedIcon />
                </Box>

                <Box>
                  <Typography variant="h5">
                    Kiểm tra bằng camera trực tiếp
                  </Typography>

                  <Typography color="text.secondary">
                    Đặt quả thanh long rõ ràng bên trong khung hình.
                  </Typography>
                </Box>
              </Stack>

              <Stack
                direction="row"
                spacing={1}
                sx={{ flexWrap: "wrap" }}
              >
                <Chip
                  size="small"
                  color={
                    isCameraOn
                      ? "success"
                      : "default"
                  }
                  label={
                    isCameraOn
                      ? "Camera đang hoạt động"
                      : "Camera đã tắt"
                  }
                />

                {isProcessing && (
                  <Chip
                    size="small"
                    color="primary"
                    icon={
                      <CircularProgress
                        size={14}
                        color="inherit"
                      />
                    }
                    label="Đang phân tích"
                  />
                )}

                {latency !== null && (
                  <Chip
                    size="small"
                    variant="outlined"
                    icon={<SpeedOutlinedIcon />}
                    label={`${latency} ms`}
                  />
                )}
              </Stack>
            </Stack>

            {errorMessage && (
              <Alert severity="error">
                {errorMessage}
              </Alert>
            )}

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  lg: "repeat(2, minmax(0, 1fr))",
                },

                gap: 2.5,
              }}
            >
              <Box>
                <Typography sx={{ fontWeight: 800, mb: 1 }}>
                  Hình ảnh camera
                </Typography>

                <Box
                  sx={{
                    minHeight: {
                      xs: 280,
                      md: 390,
                    },
                    borderRadius: 4,
                    overflow: "hidden",
                    bgcolor: "#071815",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Box
                    component="video"
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    sx={{
                      width: "100%",
                      height: "100%",
                      maxHeight: 500,
                      objectFit: "contain",
                      display: isCameraOn
                        ? "block"
                        : "none",
                    }}
                  />

                  {!isCameraOn && (
                    <Stack
                      spacing={1.5}
                      sx={{
                        alignItems: "center",
                        p: 3,
                        textAlign: "center",
                        color: "rgba(255,255,255,0.72)",
                      }}
                    >
                      <CameraAltOutlinedIcon
                        sx={{
                          fontSize: 54,
                          opacity: 0.55,
                        }}
                      />

                      <Typography color="inherit" sx={{ fontWeight: 800 }}>
                        Camera đang tắt
                      </Typography>

                      <Typography
                        variant="body2"
                        color="inherit"
                      >
                        Hãy bật camera và cấp quyền truy cập cho trình duyệt.
                      </Typography>
                    </Stack>
                  )}
                </Box>
              </Box>

              <Box>
                <Typography sx={{ fontWeight: 800, mb: 1 }}>
                  Kết quả nhận diện
                </Typography>

                <Box
                  sx={{
                    minHeight: {
                      xs: 280,
                      md: 390,
                    },
                    borderRadius: 4,
                    overflow: "hidden",
                    bgcolor: "#071815",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  {processedFrame ? (
                    <Box
                      component="img"
                      src={processedFrame}
                      alt="Kết quả nhận diện camera"
                      sx={{
                        width: "100%",
                        height: "100%",
                        maxHeight: 500,
                        objectFit: "contain",
                      }}
                    />
                  ) : (
                    <Stack
                      spacing={1.5}
                      sx={{
                        alignItems: "center",
                        p: 3,
                        textAlign: "center",
                        color: "rgba(255,255,255,0.72)",
                      }}
                    >
                      <CenterFocusStrongOutlinedIcon
                        sx={{
                          fontSize: 54,
                          opacity: 0.55,
                        }}
                      />

                      <Typography color="inherit" sx={{ fontWeight: 800 }}>
                        Chưa có kết quả
                      </Typography>

                      <Typography
                        variant="body2"
                        color="inherit"
                      >
                        Khung nhận diện sẽ được cập nhật tại đây.
                      </Typography>
                    </Stack>
                  )}
                </Box>
              </Box>
            </Box>

            <canvas
              ref={canvasRef}
              style={{
                display: "none",
              }}
            />

            <Divider />

            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              spacing={1.5}
            >
              <Button
                variant="contained"
                startIcon={
                  <VideocamOutlinedIcon />
                }
                onClick={() => {
                  void startCamera();
                }}
                disabled={isCameraOn}
              >
                Bật camera
              </Button>

              <Button
                variant="outlined"
                color="error"
                startIcon={
                  <StopCircleOutlinedIcon />
                }
                onClick={stopAndSave}
                disabled={!isCameraOn}
              >
                Tắt camera
              </Button>

              <Button
                variant="outlined"
                startIcon={
                  <RestartAltOutlinedIcon />
                }
                onClick={resetResults}
              >
                Xóa kết quả
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {(isCameraOn || processedFrame) && (
        <>
          <ResultSummary summary={summary} />

          <DetectionTable
            detections={detections}
          />
        </>
      )}
    </Stack>
  );
};


export default RealtimeCamera;
