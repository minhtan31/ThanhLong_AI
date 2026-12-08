import { createTheme, alpha } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#E11D48",
      light: "#FB7185",
      dark: "#9F1239",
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
      default: "#F6F8F7",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#0F172A",
      secondary: "#64748B",
    },
    divider: "rgba(15, 23, 42, 0.09)",
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: [
      '"Be Vietnam Pro"',
      '"Segoe UI"',
      "Arial",
      "sans-serif",
    ].join(","),
    fontSize: 15,
    h3: {
      fontWeight: 800,
      lineHeight: 1.14,
      letterSpacing: "-0.035em",
    },
    h4: {
      fontWeight: 800,
      lineHeight: 1.18,
      letterSpacing: "-0.03em",
    },
    h5: {
      fontWeight: 700,
      lineHeight: 1.28,
      letterSpacing: "-0.018em",
    },
    h6: {
      fontWeight: 700,
      lineHeight: 1.35,
      letterSpacing: "-0.012em",
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.7,
    },
    body2: {
      fontSize: "0.9rem",
      lineHeight: 1.65,
    },
    overline: {
      fontSize: "0.74rem",
      lineHeight: 1.6,
      fontWeight: 700,
      letterSpacing: "0.12em",
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
      letterSpacing: "-0.01em",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#F6F8F7",
          fontFamily: '"Be Vietnam Pro", "Segoe UI", Arial, sans-serif',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          border: "1px solid rgba(15, 23, 42, 0.075)",
          boxShadow: "0 16px 45px rgba(15, 23, 42, 0.065)",
          backgroundImage: "none",
          backgroundColor: "rgba(255,255,255,0.96)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          padding: "11px 20px",
          lineHeight: 1.4,
        },
        contained: {
          background: "#E11D48",
          boxShadow: `0 14px 28px ${alpha("#E11D48", 0.24)}`,
          "&:hover": {
            background: "#BE123C",
            boxShadow: `0 18px 34px ${alpha("#E11D48", 0.30)}`,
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
          fontWeight: 700,
          borderRadius: 12,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          color: "#0F172A",
          backgroundColor: "#F5F8F7",
          borderBottom: "1px solid rgba(15, 23, 42, 0.09)",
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
