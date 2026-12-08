import { createTheme } from "@mui/material/styles";

const font = '"Jost Variable", "Jost", "Futura", system-ui, sans-serif';

// MUI bileşenleri (form alanı, diyalog, menü, bildirim) sitenin siyah-beyaz diliyle uyumlu
export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#ffffff", contrastText: "#000000" },
    secondary: { main: "#8c8c8c" },
    error: { main: "#ff453a" },
    success: { main: "#34c759" },
    background: { default: "#000000", paper: "#141414" },
    text: { primary: "#ffffff", secondary: "rgba(255,255,255,0.66)" },
    divider: "rgba(255,255,255,0.12)",
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: font,
    button: { textTransform: "none", fontWeight: 500, letterSpacing: "0.01em" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: "#000" } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, minHeight: 44, paddingInline: 22 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: "rgba(255,255,255,0.03)",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.18)" },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.45)" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#fff", borderWidth: 1 },
        },
        input: { paddingBlock: 15 },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: "rgba(255,255,255,0.6)", "&.Mui-focused": { color: "#fff" } },
      },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 4 } } },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "#0e0e0e",
          backgroundImage: "none",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 24,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { backgroundColor: "#0a0a0a", backgroundImage: "none", borderLeft: "1px solid rgba(255,255,255,0.12)" },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 14, alignItems: "center" } },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: "#fff", color: "#000", fontSize: 13 } },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          background: "transparent",
          boxShadow: "none",
          borderBottom: "1px solid rgba(255,255,255,0.12)",
          "&::before": { display: "none" },
          "&.Mui-expanded": { margin: 0 },
        },
      },
    },
  },
});
