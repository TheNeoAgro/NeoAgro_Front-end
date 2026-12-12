import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Stack } from "@mui/material";
import { useAuth } from "./hooks/useAuth";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RecSenha from "./pages/RecSenha";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Terrenos from "./pages/Terrenos";
import Agricultores from "./pages/Agricultores";
import Cultivos from "./pages/Cultivos";
import Sementes from "./pages/Sementes";
import Fertilizantes from "./pages/Fertilizantes";
import Agrotoxicos from "./pages/Agrotoxicos";
import Aplicacoes from "./pages/Aplicacoes";
import Colheitas from "./pages/Colheitas";
import Analises from "./pages/Analises";
import Configuracoes from "./pages/Configuracoes";
import NotExists from "./pages/NotExists";
import Exportar from "./pages/Exportar";
import Sensores from "./pages/Sensores";
function ProtectedRoute() {
  const { user, loading, connectionError, restore } = useAuth();
  if (loading)
    return (
      <Box sx={{ p: 8, textAlign: "center" }}>
        <CircularProgress aria-label="Carregando sessão" />
      </Box>
    );
  if (connectionError)
    return (
      <Stack spacing={2} sx={{ maxWidth: 500, mx: "auto", p: 4, mt: 8 }}>
        <Alert severity="warning">
          Não foi possível verificar sua sessão. Confira a conexão e se o
          servidor está em execução.
        </Alert>
        <Button onClick={restore} variant="contained">
          Tentar novamente
        </Button>
      </Stack>
    );
  return user ? <Outlet /> : <Navigate to="/" replace />;
}
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/recsenha" element={<RecSenha />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/home" element={<Home />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="sensores-iot" element={<Sensores />} />
            <Route path="cadterreno" element={<Terrenos />} />
            <Route path="agricultores" element={<Agricultores />} />
            <Route path="cultivos" element={<Cultivos />} />
            <Route path="sementes" element={<Sementes />} />
            <Route path="fertilizantes" element={<Fertilizantes />} />
            <Route path="agrotoxicos" element={<Agrotoxicos />} />
            <Route path="aplicacoes" element={<Aplicacoes />} />
            <Route path="colheitas" element={<Colheitas />} />
            <Route path="analises" element={<Analises />} />
            <Route path="exportar" element={<Exportar />} />
            <Route path="configuracoes" element={<Configuracoes />} />
          </Route>
        </Route>
        <Route path="*" element={<NotExists />} />
      </Routes>
    </BrowserRouter>
  );
}
