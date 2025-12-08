import {
  Avatar,
  Box,
  createTheme,
  CssBaseline,
  Divider,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import Logo from "../pages/Logo.png";
import { useLocation, Outlet } from "react-router-dom";
import SidebarMenu from "../components/Menu";
import { usePageTitle } from "../components/usePageTitle";

export default function Home() {
  const location = useLocation();
  const [colorMode, setColorMode] = useState(false);
  const { title } = usePageTitle();
  const colorIcone = "#05853c";
  const colorTextOption = "#0e0808ff";
  const theme = createTheme({
    palette: {
      mode: colorMode ? "dark" : "light",
    },
  });

  return (
    <ThemeProvider theme={theme} defaultMode="light">
      <CssBaseline />
      <Box sx={{ width: "100vw", height: "100vh", display: "flex" }}>
        {/* MENU LATERAL */}
        <Paper
          sx={{
            position: "fixed",
            left: 0,
            top: 0,
            width: "20%",
            height: "100vh",
            borderRadius: 0,
            boxShadow: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            p: 2,
            bgcolor: "#fff",
          }}
        >
          {/* Cabeçalho com logo */}
          <Box
            mb={3}
            display="flex"
            flexDirection="row"
            alignItems="center"
            gap={1}
          >
            <img src={Logo} alt="Logo" width={40} />
            <Typography
              variant="h6"
              sx={{ color: colorIcone, fontWeight: "bold" }}
            >
              NeoAgro
            </Typography>
          </Box>

          {/* Usuário */}
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            mb={2}
          >
            <Avatar sx={{ bgcolor: colorIcone }}>AD</Avatar>
            <Typography variant="body2" mt={1}>
              Agronomo
            </Typography>
          </Box>

          {/* Campo de busca */}
          <TextField
            placeholder="Pesquisar..."
            size="small"
            fullWidth
            sx={{
              mb: 2,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />

          <Divider sx={{ width: "100%", mb: 1 }} />

          <SidebarMenu/>
        </Paper>

        {/* TOPO FIXO */}
        <Paper
          sx={{
            position: "fixed",
            top: 0,
            right: 0,
            width: "80%",
            height: "5%",
            borderRadius: 0,
            boxShadow: 1,
          }}
        >
          <Typography variant="h5" m={1}>
            {title}
          </Typography>
        </Paper>

        {/* CONTEÚDO CENTRAL (dinâmico) */}
        <Box
          sx={{
            position: "fixed",
            bottom: 0,
            right: 0,
            width: "80%",
            height: "95%",
            backgroundColor: "#f2f2f2",
            overflowY: "auto",
            p: 3,
          }}
        >
          {/* Aqui o React Router injeta o conteúdo da rota atual */}
          <Outlet />
        </Box>
      </Box>
    </ThemeProvider>
  );
}
