import { Box } from "@mui/material";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";

interface BrandLogoProps {
  size?: number;
  dark?: boolean;
}

const BrandLogo = ({
  size = 48,
  dark = false,
}: BrandLogoProps) => {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: "30% 30% 45% 45%",
        display: "grid",
        placeItems: "center",
        color: "#FFFFFF",
        background: dark
          ? "linear-gradient(145deg, #176B57, #0C4437)"
          : "linear-gradient(145deg, #E95E7E, #C9345B)",
        boxShadow: dark
          ? "0 10px 24px rgba(12, 68, 55, 0.28)"
          : "0 10px 24px rgba(201, 52, 91, 0.25)",
        transform: "rotate(3deg)",
        flexShrink: 0,
      }}
    >
      <SpaRoundedIcon
        sx={{
          fontSize: size * 0.54,
          transform: "rotate(-3deg)",
        }}
      />
    </Box>
  );
};

export default BrandLogo;