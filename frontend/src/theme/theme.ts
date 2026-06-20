import { createTheme, alpha } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0F766E",
      light: "#2DD4BF",
      dark: "#064E3B",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#22C55E",
      light: "#86EFAC",
      dark: "#166534",
      contrastText: "#FFFFFF",
    },
    error: {
      main: "#EF4444",
      dark: "#B91C1C",
    },
    warning: {
      main: "#F59E0B",
      dark: "#B45309",
    },
    success: {
      main: "#22C55E",
      dark: "#15803D",
    },
    background: {
      default: "#F3FAF7",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#0F172A",
      secondary: "#64748B",
    },
    divider: "rgba(15, 118, 110, 0.12)",
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: [
      "Inter",
      "Roboto",
      "Arial",
      "sans-serif",
    ].join(","),
    h3: {
      fontWeight: 900,
      letterSpacing: "-0.045em",
    },
    h4: {
      fontWeight: 900,
      letterSpacing: "-0.035em",
    },
    h5: {
      fontWeight: 800,
      letterSpacing: "-0.02em",
    },
    h6: {
      fontWeight: 800,
    },
    button: {
      textTransform: "none",
      fontWeight: 800,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#F3FAF7",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 22,
          border: "1px solid rgba(15, 118, 110, 0.10)",
          boxShadow: "0 20px 60px rgba(15, 23, 42, 0.08)",
          backgroundImage:
            "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(255,255,255,0.90))",
          backdropFilter: "blur(12px)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          padding: "11px 20px",
        },
        contained: {
          background: "linear-gradient(135deg, #0F766E 0%, #14B8A6 100%)",
          boxShadow: `0 14px 28px ${alpha("#0F766E", 0.24)}`,
          "&:hover": {
            background: "linear-gradient(135deg, #0B5F59 0%, #0F9F92 100%)",
            boxShadow: `0 18px 34px ${alpha("#0F766E", 0.30)}`,
          },
        },
        outlined: {
          borderWidth: 1.5,
          "&:hover": {
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 800,
          borderRadius: 12,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 900,
          color: "#0F172A",
          backgroundColor: "#ECFDF5",
          borderBottom: "1px solid rgba(15, 118, 110, 0.14)",
        },
        body: {
          borderBottom: "1px solid rgba(15, 118, 110, 0.08)",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 14,
        },
      },
    },
  },
});