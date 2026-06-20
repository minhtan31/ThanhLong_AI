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

import axiosClient from "../api/axiosClient";

import ResultSummary from "./ResultSummary";
import DetectionTable from "./DetectionTable";

import type {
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
      return "Bạn chưa cấp quyền sử dụng camera. Hãy chọn Cho phép trên trình duyệt.";
    }

    if (error.name === "NotFoundError") {
      return "Không tìm thấy camera trên thiết bị.";
    }

    if (error.name === "NotReadableError") {
      return "Camera đang được ứng dụng khác sử dụng.";
    }

    if (error.name === "OverconstrainedError") {
      return "Camera không đáp ứng được cấu hình yêu cầu.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Không thể mở camera.";
};


const RealtimeCamera = () => {
  const theme = useTheme();

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);

  const streamRef =
    useRef<MediaStream | null>(null);

  const timerRef =
    useRef<number | null>(null);

  const cameraRunningRef =
    useRef(false);

  const requestPendingRef =
    useRef(false);

  const [isCameraOn, setIsCameraOn] =
    useState(false);

  const [isProcessing, setIsProcessing] =
    useState(false);

  const [processedFrame, setProcessedFrame] =
    useState<string | null>(null);

  const [summary, setSummary] =
    useState<PredictionSummary>(EMPTY_SUMMARY);

  const [detections, setDetections] =
    useState<DetectionItem[]>([]);

  const [latency, setLatency] =
    useState<number | null>(null);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);


  const stopCamera = useCallback(() => {
    cameraRunningRef.current = false;
    requestPendingRef.current = false;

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


  const captureAndPredict =
    useCallback(async () => {
      if (
        !cameraRunningRef.current ||
        requestPendingRef.current
      ) {
        return;
      }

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

      requestPendingRef.current = true;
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
            "Trình duyệt không hỗ trợ xử lý canvas.",
          );
        }

        context.drawImage(
          video,
          0,
          0,
          frameWidth,
          frameHeight,
        );

        const frameBlob =
          await canvasToBlob(canvas);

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
          );

        const endTime = performance.now();

        if (!cameraRunningRef.current) {
          return;
        }

        const base64Image =
          response.data.frame_base64.startsWith("data:")
            ? response.data.frame_base64
            : `data:image/jpeg;base64,${response.data.frame_base64}`;

        setProcessedFrame(base64Image);
        setSummary(response.data.summary);
        setDetections(response.data.detections);

        setLatency(
          Math.round(endTime - startTime),
        );

        setErrorMessage(null);
      } catch (error) {
        console.error(
          "Realtime prediction error:",
          error,
        );

        setErrorMessage(
          "Không thể gửi khung hình đến FastAPI. Hãy kiểm tra backend và endpoint /predict/frame.",
        );
      } finally {
        requestPendingRef.current = false;
        setIsProcessing(false);
      }
    }, []);


  const startPredictionLoop =
    useCallback(() => {
      const runLoop = async () => {
        if (!cameraRunningRef.current) {
          return;
        }

        await captureAndPredict();

        if (cameraRunningRef.current) {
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
    setErrorMessage(null);

    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setErrorMessage(
        "Trình duyệt hiện tại không hỗ trợ camera.",
      );
      return;
    }

    try {
      stopCamera();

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

      const video = videoRef.current;

      if (!video) {
        stream
          .getTracks()
          .forEach((track) => {
            track.stop();
          });

        throw new Error(
          "Không tìm thấy vùng hiển thị camera.",
        );
      }

      streamRef.current = stream;
      video.srcObject = stream;

      await video.play();

      cameraRunningRef.current = true;

      setIsCameraOn(true);
      setProcessedFrame(null);
      setSummary(EMPTY_SUMMARY);
      setDetections([]);
      setLatency(null);

      startPredictionLoop();
    } catch (error) {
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
                    Camera nhận diện trực tiếp
                  </Typography>

                  <Typography color="text.secondary">
                    Đưa quả thanh long vào camera để nhận diện.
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
                      : "Camera đang tắt"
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
                    label="Đang nhận diện"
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
                  Camera gốc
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
                        Camera chưa được mở
                      </Typography>

                      <Typography
                        variant="body2"
                        color="inherit"
                      >
                        Bấm Mở camera và cấp quyền truy cập.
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
                        Bounding box sẽ được cập nhật tại đây.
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
                Mở camera
              </Button>

              <Button
                variant="outlined"
                color="error"
                startIcon={
                  <StopCircleOutlinedIcon />
                }
                onClick={stopCamera}
                disabled={!isCameraOn}
              >
                Dừng camera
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