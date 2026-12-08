import { useEffect, useRef, useState } from "react";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CameraAltRoundedIcon from "@mui/icons-material/CameraAltRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import dragonFruitHero from "../assets/dragon-fruit-hero.webp";

export type AppMode = "overview" | "image" | "camera" | "history";

interface AppHeaderProps {
  mode: AppMode;
  historyCount: number;
  onModeChange: (mode: AppMode) => void;
}

const AppHeader = ({ mode, historyCount, onModeChange }: AppHeaderProps) => {
  const [scannerTilt, setScannerTilt] = useState({ x: 0, y: 0, active: false });
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const scanFrameRef = useRef<number | null>(null);

  const stopScanFrame = () => {
    if (scanFrameRef.current !== null) {
      window.cancelAnimationFrame(scanFrameRef.current);
      scanFrameRef.current = null;
    }
  };

  const startScan = () => {
    stopScanFrame();
    setScanProgress(0);
    setIsScanning(true);
    const startedAt = performance.now();
    const duration = 2400;

    const updateProgress = (now: number) => {
      const progress = Math.min(100, ((now - startedAt) / duration) * 100);
      setScanProgress(progress);

      if (progress < 100) {
        scanFrameRef.current = window.requestAnimationFrame(updateProgress);
      } else {
        scanFrameRef.current = null;
        setIsScanning(false);
      }
    };

    scanFrameRef.current = window.requestAnimationFrame(updateProgress);
  };

  const resetScan = () => {
    stopScanFrame();
    setIsScanning(false);
    setScanProgress(0);
  };

  useEffect(() => {
    return () => {
      if (scanFrameRef.current !== null) {
        window.cancelAnimationFrame(scanFrameRef.current);
      }
    };
  }, []);

  const navItems: Array<{ value: AppMode; label: string; icon: React.ReactNode }> = [
    { value: "overview", label: "Trang chủ", icon: <HomeRoundedIcon /> },
    { value: "image", label: "Tải ảnh lên", icon: <ImageRoundedIcon /> },
    { value: "camera", label: "Camera trực tiếp", icon: <CameraAltRoundedIcon /> },
    { value: "history", label: `Lịch sử (${historyCount})`, icon: <HistoryRoundedIcon /> },
  ];

  return (
    <Box
      component="header"
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: { xs: 3.5, md: 5 },
        color: "white",
        background: "linear-gradient(125deg, #14264F 0%, #203C78 58%, #573760 100%)",
        border: "1px solid rgba(255,255,255,.1)",
        boxShadow: "0 30px 80px rgba(2,6,23,.34)",
      }}
    >
      <Box sx={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 84% 25%, rgba(251,113,133,.32), transparent 31%), radial-gradient(circle at 10% 92%, rgba(134,239,172,.14), transparent 30%)" }} />
      <Box sx={{ position: "absolute", inset: 0, opacity: 0.08, backgroundImage: "linear-gradient(rgba(255,255,255,.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.2) 1px, transparent 1px)", backgroundSize: "44px 44px" }} />

      <Box sx={{ position: "relative", zIndex: 1, px: { xs: 2, sm: 3, md: 4 } }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={1.5}
          sx={{ minHeight: 76, py: 1.5, alignItems: { xs: "stretch", lg: "center" }, justifyContent: "space-between", borderBottom: mode === "overview" ? "1px solid rgba(255,255,255,.09)" : 0 }}
        >
          <Stack direction="row" spacing={1.1} sx={{ alignItems: "center", justifyContent: { xs: "space-between", lg: "flex-start" } }}>
            <Stack direction="row" spacing={1.1} sx={{ alignItems: "center" }}>
              <Box sx={{ width: 40, height: 40, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: "#E11D48", boxShadow: "0 0 30px rgba(225,29,72,.38)" }}>
                <SpaRoundedIcon />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 19, lineHeight: 1.15, letterSpacing: "-.025em" }}>DragonVision</Typography>
                <Typography variant="caption" sx={{ color: "rgba(255,255,255,.5)" }}>Hệ thống kiểm định chất lượng bằng AI</Typography>
              </Box>
            </Stack>
            <Chip size="small" label="YOLO11s" sx={{ display: { lg: "none" }, color: "#FDA4AF", bgcolor: "rgba(225,29,72,.12)" }} />
          </Stack>

          <Stack direction="row" spacing={0.5} sx={{ overflowX: "auto", pb: { xs: 0.5, lg: 0 }, justifyContent: { lg: "center" } }}>
            {navItems.map((item) => (
              <Button
                key={item.value}
                size="small"
                startIcon={item.icon}
                onClick={() => onModeChange(item.value)}
                sx={{
                  flexShrink: 0,
                  px: 1.5,
                  color: mode === item.value ? "white" : "rgba(255,255,255,.58)",
                  bgcolor: mode === item.value ? "rgba(225,29,72,.18)" : "transparent",
                  border: mode === item.value ? "1px solid rgba(251,113,133,.28)" : "1px solid transparent",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "rgba(225,29,72,.14)", boxShadow: "none" },
                  "& .MuiButton-startIcon": { mr: 0.7, "& svg": { fontSize: 18 } },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>

          <Button
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            onClick={() => onModeChange("image")}
            sx={{ display: { xs: "none", lg: "inline-flex" }, bgcolor: "#E11D48", boxShadow: "0 12px 30px rgba(225,29,72,.28)", "&:hover": { bgcolor: "#BE123C" } }}
          >
            Bắt đầu kiểm tra
          </Button>
        </Stack>

        {mode === "overview" && (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.25fr) minmax(360px, .75fr)" },
              gap: { xs: 4, lg: 7 },
              alignItems: "center",
              py: { xs: 4, md: 6 },
              pb: { xs: 5, md: 7 },
            }}
          >
            <Box>
              <Chip
                label="NÔNG NGHIỆP THÔNG MINH · THỊ GIÁC MÁY TÍNH · AI GIẢI THÍCH ĐƯỢC"
                variant="outlined"
                sx={{ mb: 3, color: "#86EFAC", borderColor: "rgba(134,239,172,.3)", bgcolor: "rgba(34,197,94,.07)", letterSpacing: ".08em", fontSize: { xs: 10, sm: 12 } }}
              />
              <Typography
                component="h1"
                sx={{ maxWidth: 790, fontSize: { xs: 37, sm: 52, md: 60 }, lineHeight: 1.08, fontWeight: 800, letterSpacing: "-.045em" }}
              >
                <Box component="span" sx={{ display: "block" }}>Smarter quality control</Box>
                <Box component="span" sx={{ display: "block" }}>
                  for <Box component="span" sx={{ color: "#FB7185" }}>dragon fruit.</Box>
                </Box>
              </Typography>
              <Typography sx={{ mt: 2.5, maxWidth: 680, color: "rgba(255,255,255,.64)", lineHeight: 1.75, fontSize: { xs: 16, md: 18 } }}>
                Tải ảnh lên hoặc sử dụng camera trực tiếp để nhận diện thanh long tươi, non và hư/lỗi với kết quả phân tích rõ ràng bằng tiếng Việt.
              </Typography>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 3.5 }}>
                <Button variant="contained" size="large" startIcon={<ImageRoundedIcon />} endIcon={<ArrowForwardRoundedIcon />} onClick={() => onModeChange("image")} sx={{ bgcolor: "#E11D48", "&:hover": { bgcolor: "#BE123C" } }}>
                  Tải ảnh lên
                </Button>
                <Button variant="outlined" size="large" startIcon={<CameraAltRoundedIcon />} onClick={() => onModeChange("camera")} sx={{ color: "white", borderColor: "rgba(255,255,255,.28)", "&:hover": { borderColor: "#86EFAC", bgcolor: "rgba(134,239,172,.06)" } }}>
                  Mở camera trực tiếp
                </Button>
              </Stack>

              <Stack direction="row" spacing={{ xs: 3, sm: 6 }} sx={{ mt: 4 }}>
                {[
                  { value: "< 1 giây", label: "Thời gian suy luận" },
                  { value: "3", label: "Nhóm chất lượng" },
                  { value: historyCount, label: "Bản ghi lịch sử" },
                ].map((item) => (
                  <Box key={item.label}>
                    <Typography sx={{ fontSize: { xs: 22, sm: 27 }, fontWeight: 800, letterSpacing: "-.025em" }}>{item.value}</Typography>
                    <Typography variant="caption" sx={{ color: "rgba(255,255,255,.45)" }}>{item.label}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Box
              onPointerMove={(event) => {
                const bounds = event.currentTarget.getBoundingClientRect();
                const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 12;
                const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 12;
                setScannerTilt({ x, y, active: true });
              }}
              onPointerEnter={() => {
                setScannerTilt((current) => ({ ...current, active: true }));
                startScan();
              }}
              onPointerLeave={() => {
                setScannerTilt({ x: 0, y: 0, active: false });
                resetScan();
              }}
              sx={{
                width: "100%",
                maxWidth: 460,
                justifySelf: "center",
                p: 2.25,
                borderRadius: 4,
                background: "linear-gradient(155deg, rgba(190,24,93,.42), rgba(30,41,59,.72))",
                border: "1px solid rgba(251,113,133,.3)",
                boxShadow: "0 30px 70px rgba(0,0,0,.28)",
                backdropFilter: "blur(16px)",
                transform: `perspective(1000px) rotateX(${-scannerTilt.y * 0.45}deg) rotateY(${scannerTilt.x * 0.45}deg)`,
                transformStyle: "preserve-3d",
                transition: scannerTilt.active ? "transform 60ms linear" : "transform 420ms cubic-bezier(.2,.8,.2,1)",
                willChange: "transform",
                "@media (prefers-reduced-motion: reduce)": { transform: "none", transition: "none" },
              }}
            >
              <Stack direction="row" sx={{ mb: 1.75, alignItems: "center", justifyContent: "space-between" }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#86EFAC", boxShadow: "0 0 12px #86EFAC" }} />
                  <Typography sx={{ fontWeight: 700, letterSpacing: ".1em", fontSize: 13 }}>QUÉT THANH LONG</Typography>
                </Stack>
                <Chip
                  size="small"
                  label={isScanning ? "ĐANG QUÉT..." : scanProgress === 100 ? "HOÀN TẤT ✓" : "SẴN SÀNG ✓"}
                  sx={{
                    minWidth: 98,
                    color: isScanning ? "#BFDBFE" : "#052E16",
                    bgcolor: isScanning ? "rgba(59,130,246,.16)" : "#86EFAC",
                    border: isScanning ? "1px solid rgba(96,165,250,.45)" : "1px solid transparent",
                    boxShadow: isScanning ? "0 0 22px rgba(59,130,246,.22)" : "none",
                  }}
                />
              </Stack>

              <Box sx={{ position: "relative", minHeight: 300, borderRadius: 3, overflow: "hidden", display: "grid", placeItems: "center", bgcolor: "#0D2B3A", border: "1px solid rgba(134,239,172,.25)", backgroundImage: "linear-gradient(rgba(134,239,172,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(134,239,172,.08) 1px, transparent 1px)", backgroundSize: "42px 42px" }}>
                <Box sx={{ position: "absolute", width: 230, height: 230, borderRadius: "50%", border: "6px solid rgba(251,113,133,.24)", boxShadow: "inset 0 0 28px rgba(251,113,133,.1)" }} />
                {scannerTilt.active && scanProgress > 0 && (
                  <>
                    <Box
                      sx={{
                        position: "absolute",
                        width: 230,
                        height: 230,
                        borderRadius: "50%",
                        background: scanProgress === 100
                          ? "#60A5FA"
                          : "conic-gradient(from 0deg, #60A5FA 0deg 318deg, transparent 318deg 360deg)",
                        WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 7px), #000 0)",
                        mask: "radial-gradient(farthest-side, transparent calc(100% - 7px), #000 0)",
                        filter: "drop-shadow(0 0 8px rgba(96,165,250,.8))",
                        transform: `rotate(${scanProgress * 3.6}deg)`,
                        transition: "transform 30ms linear",
                      }}
                    />
                    <Box
                      sx={{
                        position: "absolute",
                        zIndex: 2,
                        left: "9%",
                        right: "9%",
                        height: 2,
                        bgcolor: "#60A5FA",
                        boxShadow: "0 0 8px #60A5FA, 0 0 24px rgba(96,165,250,.9)",
                        top: "20%",
                        opacity: 1,
                        animation: "scanSweep 600ms ease-in-out 4 alternate forwards",
                        "@keyframes scanSweep": {
                          from: { top: "20%", opacity: .55 },
                          to: { top: "80%", opacity: 1 },
                        },
                      }}
                    />
                  </>
                )}
                <Box
                  component="img"
                  src={dragonFruitHero}
                  alt="Quả thanh long sẵn sàng để AI kiểm tra chất lượng"
                  sx={{
                    position: "relative",
                    zIndex: 1,
                    width: 190,
                    height: 225,
                    objectFit: "contain",
                    filter: "drop-shadow(0 24px 22px rgba(0,0,0,.34))",
                    transform: `translate3d(${scannerTilt.x * 0.75}px, ${scannerTilt.y * 0.75}px, 55px) rotateX(${-scannerTilt.y * 0.8}deg) rotateY(${scannerTilt.x * 0.9}deg)`,
                    transition: scannerTilt.active ? "transform 60ms linear" : "transform 460ms cubic-bezier(.2,.8,.2,1)",
                    willChange: "transform",
                    "@media (prefers-reduced-motion: reduce)": { transform: "none", transition: "none" },
                  }}
                />
                <Box sx={{ position: "absolute", left: 18, top: 18, width: 28, height: 28, borderLeft: "2px solid #86EFAC", borderTop: "2px solid #86EFAC" }} />
                <Box sx={{ position: "absolute", right: 18, bottom: 18, width: 28, height: 28, borderRight: "2px solid #86EFAC", borderBottom: "2px solid #86EFAC" }} />
                <Typography sx={{ position: "absolute", zIndex: 3, bottom: 30, color: scanProgress > 0 ? "#93C5FD" : "rgba(255,255,255,.34)", fontSize: 18, fontWeight: 800 }}>
                  {scanProgress > 0 ? `${Math.round(scanProgress)}%` : "0%"}
                </Typography>
                <Typography sx={{ position: "absolute", zIndex: 3, bottom: 11, color: scanProgress > 0 ? "#93C5FD" : "rgba(255,255,255,.34)", fontSize: 10, fontWeight: 700, letterSpacing: ".1em" }}>
                  {isScanning ? "ĐANG PHÂN TÍCH CHẤT LƯỢNG" : scanProgress === 100 ? "QUÉT HOÀN TẤT" : "RÊ CHUỘT ĐỂ QUÉT"}
                </Typography>
              </Box>

              <Box
                sx={{
                  mt: 1.5,
                  height: 48,
                  borderRadius: 2.5,
                  overflow: "hidden",
                  border: "1px solid rgba(96,165,250,.28)",
                  bgcolor: "rgba(8,21,46,.32)",
                  "@keyframes signalFlow": { from: { strokeDashoffset: 120 }, to: { strokeDashoffset: 0 } },
                }}
              >
                <Box component="svg" viewBox="0 0 420 48" preserveAspectRatio="none" sx={{ width: "100%", height: "100%" }} aria-label="Mô phỏng tín hiệu AI">
                  <polyline
                    points="0,24 16,29 32,17 48,31 64,27 80,12 96,28 112,25 128,35 144,19 160,24 176,13 192,30 208,21 224,26 240,15 256,32 272,28 288,36 304,18 320,25 336,12 352,30 368,22 384,33 400,19 420,25"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ filter: "drop-shadow(0 0 5px rgba(96,165,250,.8))", strokeDasharray: scanProgress > 0 && scanProgress < 100 ? "16 8" : "none", animation: isScanning ? "signalFlow 1.4s linear infinite" : "none" }}
                  />
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1.1, mt: 1.25 }}>
                {[{ label: "Ngưỡng tin cậy", value: "48%" }, { label: "Kích thước đầu vào", value: "640 px" }, { label: "Nhóm chất lượng", value: "3" }, { label: "Mô hình AI", value: "YOLO11s" }].map((item) => (
                  <Box key={item.label} sx={{ minWidth: 0, p: 1.25, borderRadius: 2.5, bgcolor: alpha("#FFFFFF", .065), border: "1px solid rgba(255,255,255,.1)" }}>
                    <Typography variant="caption" sx={{ color: "rgba(255,255,255,.4)" }}>{item.label}</Typography>
                    <Typography sx={{ color: scanProgress > 0 ? "#93C5FD" : "white", fontWeight: 700, fontSize: 14 }}>{item.value}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default AppHeader;
