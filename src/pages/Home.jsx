import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Menu as MenuIcon,
  ChevronLeft,
  ChevronRight,
  DarkModeOutlined,
  LightModeOutlined,
  DownloadOutlined,
} from "@mui/icons-material";
import { Outlet, useLocation } from "react-router-dom";
import Logo from "./Logo.png";
import Menu, { menuGroups } from "../components/Menu";
import { useAuth } from "../hooks/useAuth";
import { useThemeMode } from "../components/AppTheme";
const sidebarWidth = { md: "240px", lg: "clamp(240px, 20vw, 300px)" };
const compactWidth = "72px";
export default function Home() {
  const { user, logout } = useAuth();
  const { mode, toggle } = useThemeMode();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(() => {
    try {
      return localStorage.getItem("neoagro-sidebar-compact") === "true";
    } catch {
      return false;
    }
  });
  const activeSidebarWidth = compact ? { md: compactWidth } : sidebarWidth;
  function toggleSidebar() {
    const next = !compact;
    setCompact(next);
    try {
      localStorage.setItem("neoagro-sidebar-compact", String(next));
    } catch {
      // A preferência continua válida para esta sessão.
    }
  }
  const [search, setSearch] = useState("");
  const [online, setOnline] = useState(navigator.onLine);
  const [install, setInstall] = useState(null);
  const [installGuide, setInstallGuide] = useState(false);
  const [standalone, setStandalone] = useState(() =>
    navigator.standalone === true || window.matchMedia?.("(display-mode: standalone)").matches === true,
  );
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const [error, setError] = useState("");
  const title =
    menuGroups
      .flatMap((group) => group.items)
      .find((item) => location.pathname.toLowerCase().endsWith("/" + item.to))
      ?.label || "NeoAgro";
  useEffect(() => {
    document.title = title + " · NeoAgro";
  }, [title]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    const connected = () => setOnline(navigator.onLine);
    const installable = (event) => {
      event.preventDefault();
      setInstall(event);
    };
    const displayMode = window.matchMedia?.("(display-mode: standalone)");
    const installed = () => { setStandalone(true); setInstall(null); setInstallGuide(false); };
    const displayChanged = () => setStandalone(navigator.standalone === true || displayMode?.matches === true);
    window.addEventListener("online", connected);
    window.addEventListener("offline", connected);
    window.addEventListener("beforeinstallprompt", installable);
    window.addEventListener("appinstalled", installed);
    displayMode?.addEventListener?.("change", displayChanged);
    return () => {
      window.removeEventListener("online", connected);
      window.removeEventListener("offline", connected);
      window.removeEventListener("beforeinstallprompt", installable);
      window.removeEventListener("appinstalled", installed);
      displayMode?.removeEventListener?.("change", displayChanged);
    };
  }, []);
  async function sair() {
    try {
      await logout();
    } catch (error) {
      setError(error.message);
    }
  }
  const renderSidebar = (collapsed = false) => (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        p: collapsed ? 1 : 2,
      }}
    >
      <Box sx={{ mb: collapsed ? 1.5 : 2.5, display: "flex", alignItems: "center", gap: 1 }}>
        <img src={Logo} alt="Logo NeoAgro" width={40} />
        {!collapsed && <Typography variant="h6" sx={{ color: "primary.main", fontWeight: "bold" }}>
          NeoAgro
        </Typography>}
      </Box>
      {collapsed && <Tooltip title="Expandir menu" placement="right"><IconButton aria-label="Expandir menu" onClick={toggleSidebar} sx={{ mb: 1 }}><ChevronRight /></IconButton></Tooltip>}
      {!collapsed && <Tooltip title="Recolher menu" placement="right"><IconButton aria-label="Recolher menu" onClick={toggleSidebar} sx={{ alignSelf: "flex-end", mb: 1, display: { xs: "none", md: "inline-flex" } }}><ChevronLeft /></IconButton></Tooltip>}
      {!collapsed && <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          mb: 2,
          width: "100%",
        }}
      >
        <Avatar
          sx={{
            bgcolor: "#e6f2e8",
            color: "#236c37",
            fontSize: 15,
            fontWeight: 600,
            width: 38,
            height: 38,
          }}
        >
          {user.nome?.slice(0, 2).toUpperCase()}
        </Avatar>
        <Typography variant="body2" mt={1}>
          {user.perfil === "AGRONOMO" ? "Agrônomo(a)" : "Agricultor(a)"}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ overflowWrap: "anywhere", textAlign: "center" }}
        >
          {user.nome}
        </Typography>
      </Box>
      <TextField
        placeholder="Pesquisar..."
        aria-label="Pesquisar no menu"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        sx={{ mb: 2, "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
      />
      <Divider sx={{ width: "100%", mb: 1 }} />
      </>}
      <Menu compact={collapsed} search={collapsed ? "" : search} onNavigate={() => setOpen(false)} onLogout={sair} />
    </Box>
  );
  return (
    <Box sx={{ minHeight: "100dvh", width: "100%" }}>
      <Paper
        sx={{
          display: { xs: "none", md: "block" },
          position: "fixed",
          left: 0,
          top: 0,
          width: activeSidebarWidth,
          transition: "width 180ms ease",
          height: "100dvh",
          overflowY: "auto",
          borderRadius: 0,
          boxShadow: "none",
          borderRight: "1px solid",
          borderColor: "divider",
          zIndex: 1200,
        }}
      >
        {renderSidebar(compact)}
      </Paper>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        sx={{ display: { md: "none" }, "& .MuiDrawer-paper": { width: "min(280px, 88vw)" } }}
      >
        {renderSidebar(false)}
      </Drawer>
      <Paper
        component="header"
        sx={{
          position: "fixed",
          top: 0,
          left: { xs: 0, ...activeSidebarWidth },
          transition: "left 180ms ease",
          right: 0,
          minHeight: 58,
          borderRadius: 0,
          boxShadow: "none",
          borderBottom: "1px solid",
          borderColor: "divider",
          zIndex: 1100,
          px: { xs: 1, md: 3 },
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <IconButton
          aria-label="Abrir menu"
          onClick={() => setOpen(true)}
          sx={{ display: { md: "none" } }}
        >
          <MenuIcon />
        </IconButton>
        <Typography
          variant="h5"
          sx={{ flex: 1, minWidth: 0, fontSize: { xs: 19, sm: 22 } }}
        >
          {title}
        </Typography>
        {!standalone && (install || isIOS) && (
          <Tooltip title={isIOS ? "Adicionar à Tela de Início" : "Instalar aplicativo"}>
            <IconButton
              aria-label={isIOS ? "Adicionar à Tela de Início" : "Instalar aplicativo"}
              onClick={async () => {
                if (isIOS) { setInstallGuide(true); return; }
                try { await install.prompt(); }
                catch { setError("Não foi possível abrir a instalação. Tente pelo menu do navegador."); }
                finally { setInstall(null); }
              }}
            >
              <DownloadOutlined />
            </IconButton>
          </Tooltip>
        )}
        <Tooltip title="Alternar tema">
          <IconButton aria-label="Alternar tema" onClick={toggle}>
            {mode === "light" ? <DarkModeOutlined /> : <LightModeOutlined />}
          </IconButton>
        </Tooltip>
      </Paper>
      <Dialog open={installGuide} onClose={() => setInstallGuide(false)} fullWidth maxWidth="xs">
        <DialogTitle>NeoAgro no iPhone ou iPad</DialogTitle>
        <DialogContent>
          <Typography>Abra o NeoAgro no Safari e siga estes passos:</Typography>
          <Box component="ol" sx={{ pl: 3, "& li": { my: 1.5 } }}>
            <li>Toque em Compartilhar (quadrado com uma seta para cima). Dependendo da versão, essa opção fica no menu de mais opções.</li>
            <li>Escolha Adicionar à Tela de Início. Se não aparecer, procure em Editar Ações.</li>
            <li>Se houver a opção Abrir como App da Web, ative-a. Depois toque em Adicionar.</li>
          </Box>
          {!window.isSecureContext && <Alert severity="info">Nesta prévia pelo IP, mantenha o celular no mesmo Wi-Fi e o computador ligado. O cache offline do aplicativo precisa de um endereço HTTPS.</Alert>}
        </DialogContent>
        <DialogActions><Button onClick={() => setInstallGuide(false)}>Entendi</Button></DialogActions>
      </Dialog>
      <Box
        component="main"
        sx={{
          ml: { xs: 0, ...activeSidebarWidth },
          transition: "margin-left 180ms ease",
          pt: "82px",
          px: { xs: 2, md: 3 },
          pb: 3,
          minHeight: "100dvh",
          bgcolor: "background.default",
          minWidth: 0,
        }}
      >
        {!online && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Sem conexão. Conecte-se para consultar e salvar seus registros.
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        <Outlet />
      </Box>
    </Box>
  );
}
