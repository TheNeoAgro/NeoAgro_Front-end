import { createContext, useContext, useMemo, useState } from "react";
import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
const ThemeMode = createContext();
export const useThemeMode = () => useContext(ThemeMode);
export default function AppTheme({ children }) {
  const [mode, setMode] = useState(() =>
    localStorage.getItem("neoagro-theme") === "dark" ? "dark" : "light",
  );
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: mode === "dark" ? "#81c784" : "#05853c" },
          background: {
            default: mode === "dark" ? "#151815" : "#f4f5f4",
            paper: mode === "dark" ? "#202420" : "#fff",
          },
          divider: mode === "dark" ? "#353b35" : "#e2e7e2",
          text: {
            primary: mode === "dark" ? "#eef1ee" : "#29332c",
            secondary: mode === "dark" ? "#adb8ae" : "#68736b",
          },
        },
        typography: {
          h5: { fontSize: "1.4rem", fontWeight: 600 },
          h6: { fontSize: "1.05rem", fontWeight: 600 },
          button: { textTransform: "none", fontWeight: 600 },
        },
        components: {
          MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
          MuiCard: {
            styleOverrides: {
              root: {
                border: "1px solid",
                borderColor: mode === "dark" ? "#353b35" : "#e2e7e2",
                boxShadow: "0 2px 3px rgba(24,39,28,.025)",
                borderRadius: 8,
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              elevation3: { boxShadow: "0 2px 8px rgba(24,39,28,.07)" },
            },
          },
          MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { borderRadius: 6, minHeight: 38 } },
          },
          MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 6 } } },
          MuiTableCell: {
            styleOverrides: {
              head: {
                backgroundColor: mode === "dark" ? "#252c25" : "#f8faf8",
              },
              root: { borderColor: mode === "dark" ? "#353b35" : "#e8ece8" },
            },
          },
        },
      }),
    [mode],
  );
  const toggle = () =>
    setMode((previous) => {
      const next = previous === "light" ? "dark" : "light";
      localStorage.setItem("neoagro-theme", next);
      return next;
    });
  return (
    <ThemeMode.Provider value={{ mode, toggle }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeMode.Provider>
  );
}
