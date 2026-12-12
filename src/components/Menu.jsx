import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Tooltip,
} from "@mui/material";
import {
  DashboardOutlined as Dashboard,
  SensorsOutlined,
  TerrainOutlined as Terrain,
  PeopleOutline as Map,
  GrassOutlined as Grass,
  ScienceOutlined as Science,
  SpaOutlined as Spa,
  AgricultureOutlined as Agriculture,
  BiotechOutlined,
  GrainOutlined,
  FileDownloadOutlined as FileDownload,
  SettingsOutlined as Settings,
  LogoutOutlined as ExitToApp,
  WaterDropOutlined as WaterDrop,
} from "@mui/icons-material";
import MenuItem from "./MenuItem";
export const menuGroups = [
  {
    label: "GERAL",
    items: [
      { to: "dashboard", label: "Dashboard", icon: Dashboard },
      { to: "sensores-iot", label: "Sensores", icon: SensorsOutlined },
      { to: "cadterreno", label: "Terrenos", icon: Terrain },
      { to: "agricultores", label: "Agricultores", icon: Map },
    ],
  },
  {
    label: "PLANTIO",
    items: [
      { to: "cultivos", label: "Cultivos", icon: Grass },
      { to: "agrotoxicos", label: "Agrotóxicos", icon: Science },
      { to: "fertilizantes", label: "Fertilizantes", icon: Spa },
      { to: "sementes", label: "Sementes", icon: GrainOutlined },
      { to: "aplicacoes", label: "Aplicações", icon: WaterDrop },
      { to: "colheitas", label: "Colheitas", icon: Agriculture },
    ],
  },
  {
    label: "RELATÓRIOS",
    items: [
      { to: "analises", label: "Análises", icon: BiotechOutlined },
      { to: "exportar", label: "Exportar", icon: FileDownload },
    ],
  },
  {
    label: "CONFIGURAÇÕES",
    items: [{ to: "configuracoes", label: "Configurações", icon: Settings }],
  },
];
export default function Menu({ onNavigate, onLogout, search = "", compact = false }) {
  const normalize = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  return (
    <Box component="nav" aria-label="Menu principal" sx={{ width: "100%" }}>
      <List sx={{ width: "100%", color: "#05853c" }}>
        {menuGroups.map((group) => {
          const items = group.items.filter((item) =>
            normalize(item.label).includes(normalize(search)),
          );
          return items.length ? (
            <Box key={group.label}>
              {!compact && <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  pl: 2,
                  pt: 1.5,
                  pb: 0.5,
                  display: "block",
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: 0.6,
                }}
              >
                {group.label}
              </Typography>}
              {items.map((item) => (
                <MenuItem
                  key={item.to}
                  to={"/home/" + item.to}
                  label={item.label}
                  icon={item.icon}
                  colorSelected="#05853c"
                  onNavigate={onNavigate}
                  compact={compact}
                />
              ))}
            </Box>
          ) : null;
        })}
        <Tooltip title={compact ? "Sair" : ""} placement="right"><ListItemButton
          onClick={onLogout}
          aria-label="Sair da conta"
          sx={{ minHeight: 40, pl: compact ? 1.5 : 1.9, borderRadius: 1, justifyContent: compact ? "center" : "flex-start" }}
        >
          <ListItemIcon sx={{ minWidth: compact ? 0 : 34 }}>
            <ExitToApp sx={{ color: "text.secondary", fontSize: 21 }} />
          </ListItemIcon>
          {!compact && <ListItemText
            primary="Sair"
            slotProps={{ primary: { fontSize: 14, color: "text.secondary" } }}
          />}
        </ListItemButton></Tooltip>
      </List>
    </Box>
  );
}
