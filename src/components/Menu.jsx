import React, { useState } from "react";
import { List, Typography } from "@mui/material";
import {
  Dashboard,
  Terrain,
  Map,
  Grass,
  Science,
  Spa,
  Agriculture,
  BarChart,
  FileDownload,
  Settings,
  ExitToApp
} from "@mui/icons-material";
import MenuItem from "../components/MenuItem"; // ajuste o caminho conforme necessário

const SidebarMenu = ({ colorIcone = "#05853c", colorTextOption = "#156412ff" }) => {
    const [titulo, setTitulo] = useState('')
  return (
    <List sx={{ width: "100%", color: colorIcone }}>
      {/* GERAL */}
      <Typography variant="caption" color="text.secondary" sx={{ pl: 2 }}>
        GERAL
      </Typography>

      <MenuItem
        to="/home/dashboard"
        icon={Dashboard}
        label="Dashboard"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
        onClick={() => setTitulo('Dashboard') }
      />

      <MenuItem
        to="/home/cadterreno"
        icon={Terrain}
        label="Terrenos"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      <MenuItem
        to="/home/agricultores"
        icon={Map}
        label="Agricultores"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      {/* PLANTIO */}
      <Typography variant="caption" color="text.secondary" sx={{ pl: 2, pt: 1 }}>
        PLANTIO
      </Typography>

      <MenuItem
        to="/home/cultivos"
        icon={Grass}
        label="Cultivos"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      <MenuItem
        to="/home/agrotoxicos"
        icon={Science}
        label="Agrotóxicos"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      <MenuItem
        to="/home/fertilizantes"
        icon={Spa}
        label="Fertilizantes"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      <MenuItem
        to="/home/sementes"
        icon={Agriculture}
        label="Sementes"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      {/* RELATÓRIOS */}
      <Typography variant="caption" color="text.secondary" sx={{ pl: 2, pt: 1 }}>
        RELATÓRIOS
      </Typography>

      <MenuItem
        to="/home/analises"
        icon={BarChart}
        label="Análises"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      <MenuItem
        to="/home/exportar"
        icon={FileDownload}
        label="Exportar"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      {/* CONFIGURAÇÕES */}
      <Typography variant="caption" color="text.secondary" sx={{ pl: 2, pt: 1 }}>
        CONFIGURAÇÕES
      </Typography>

      <MenuItem
        to="/home/configuracoes"
        icon={Settings}
        label="Configurações"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />

      <MenuItem
        to="/"
        icon={ExitToApp}
        label="Sair"
        colorSelected={colorIcone}
        colorDefault={colorTextOption}
      />
    </List>
  );
};

export default SidebarMenu;
